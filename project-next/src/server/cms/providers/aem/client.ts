/**
 * AEM Client
 *
 * Responsável por buscar dados de página do Adobe Experience Manager.
 *
 * DIVERGÊNCIA DO TOSTUDY (necessária): o ToStudy usa o Sling Model Exporter
 * (.model.json), que depende de código Java no AEM. Este portal não tem
 * bundle Java — então lemos o JCR bruto via .infinity.json e montamos o
 * PortalPage aqui (mesma forma de dados, mesma arquitetura nas demais camadas).
 *
 * Implementa a lógica de fallback para paths que terminam com /index, permitindo que
 * URLs como /exemplo resolvam para /exemplo/index no AEM.
 *
 * O cache de conteúdo é gerenciado pelo Next.js Data Cache, com revalidação configurada
 * para 60 segundos em produção. Em ambientes locais, o cache é desabilitado para facilitar
 * o desenvolvimento com dados frescos.
 *
 * Este módulo é consumido pelo AEMAdapter, que mapeia os dados brutos do AEM para o contrato
 * NormalizedPage usado pelo restante do portal.
 */

import type { PortalPage } from "@/common/types/aem";
import { getAuthHeader } from "./auth";

const AEM_HOST = process.env.AEM_HOST ?? "http://localhost:4502";
const AEM_CONTENT_PREFIX =
  process.env.AEM_CONTENT_PREFIX ?? "";

// Tempo de revalidação do Data Cache do Next.js, espelhado ao da página.
// Mantido em sincronia com src/app/[...slug]/page.tsx.
const AEM_ENV = process.env.AEM_ENV ?? "local";
const DATA_CACHE_REVALIDATE = AEM_ENV === "prod" ? 60 : 0;

/**
 * Busca dados de uma página AEM via JSON bruto do JCR.
 * Endpoint: GET {AEM_HOST}{AEM_CONTENT_PREFIX}/{path}.infinity.json
 *
 * Quando o path direto retorna 404, tenta também {path}/index como fallback.
 * Isso permite que /exemplo resolva para /exemplo/index no AEM.
 *
 * O cache de conteúdo é gerenciado pelo Next.js Data Cache (revalidate: 60s em prod).
 *
 * @returns PortalPage | null (null em caso de 404)
 * @throws em caso de erro de autenticação (401/403) ou timeout
 */
export async function fetchPage(path: string): Promise<PortalPage | null> {
  // Normaliza o path: remove leading slash, trailing slash e extensão .html
  const cleanPath = path
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .replace(/\.html$/, "");

  // Tentativa 1: path direto
  const result = await fetchPageDirect(cleanPath);
  if (result !== null) return result;

  // Tentativa 2: path + /index (comportamento padrão de servidor web)
  // Ex: "exemplo" → "exemplo/index"
  return fetchPageDirect(`${cleanPath}/index`);
}

async function fetchPageDirect(cleanPath: string): Promise<PortalPage | null> {
  const url = `${AEM_HOST}${AEM_CONTENT_PREFIX}/${cleanPath}.infinity.json`;

  // Em local, desabilita o Data Cache para que router.refresh() do Universal Editor
  // sempre busque dados frescos do AEM. Em staging/prod, usa revalidate + tags
  // para cache com invalidação on-demand.
  const cacheOptions: RequestInit =
    AEM_ENV === "local"
      ? { cache: "no-store" }
      : {
          next: {
            revalidate: DATA_CACHE_REVALIDATE,
            tags: [`page:${cleanPath}`],
          },
        };

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: await getAuthHeader(),
        Accept: "application/json",
      },
      ...cacheOptions,
    });
  } catch (err) {
    throw new Error(
      `AEM fetch failed for path "${cleanPath}": ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (response.status === 404) {
    return null;
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      `AEM authentication failed (${response.status}) for path "${cleanPath}". Check auth configuration (Basic Auth or IMS).`,
    );
  }

  if (response.status >= 500) {
    throw new Error(`unexpected status ${response.status}`);
  }

  if (!response.ok) {
    // Erros 4xx (400, 410, etc.) — tratamos como "não encontrado"
    // para permitir que o fallback /index seja tentado ou que o fluxo continue.
    return null;
  }

  const raw = (await response.json()) as Record<string, unknown>;
  return mapRawJcrToPortalPage(raw, `${AEM_CONTENT_PREFIX}/${cleanPath}`);
}

// ─── JCR → PortalPage ────────────────────────────────────────────────────────
// Substitui o trabalho que o Sling Model Java faria no ToStudy:
// transforma o JSON bruto do JCR no contrato PortalPage.

function mapRawJcrToPortalPage(
  raw: Record<string, unknown>,
  pagePath: string,
): PortalPage | null {
  const content = raw["jcr:content"] as Record<string, unknown> | undefined;
  if (!content) return null;

  // Seções: nós filhos de jcr:content/root.
  // O template do UE (component-definition) grava sectionType, version e
  // componentGroup em cada nó — mesmos campos que o Sling Model exporia.
  const root = (content.root ?? {}) as Record<string, unknown>;
  const sections = Object.entries(root)
    .filter(
      ([key, value]) =>
        !key.startsWith("jcr:") &&
        typeof value === "object" &&
        value !== null,
    )
    .map(([nodeName, value]) => {
      const node = value as Record<string, unknown>;
      const resourceType = (node["sling:resourceType"] as string) ?? "";
      const type =
        (node.sectionType as string) ??
        resourceType.split("/").pop() ??
        nodeName;
      const data = Object.fromEntries(
        Object.entries(node).filter(
          ([k]) => !k.startsWith("jcr:") && !k.startsWith("sling:"),
        ),
      );
      return {
        id: `${pagePath}/jcr:content/root/${nodeName}`,
        type,
        version: (node.version as string) ?? "v1",
        data,
      };
    })
    .filter((section) => Boolean(section.type));

  const componentGroupsRaw = content.componentGroups;
  const componentGroups = Array.isArray(componentGroupsRaw)
    ? (componentGroupsRaw as string[])
    : typeof componentGroupsRaw === "string"
      ? [componentGroupsRaw]
      : ["html/_shared"];

  return {
    path: pagePath,
    title: (content["jcr:title"] as string) ?? "",
    pageTitle: content.pageTitle as string | undefined,
    description: content.description as string | undefined,
    favicon: content.favicon as string | undefined,
    componentGroups,
    sections,
    metaTitle: content.metaTitle as string | undefined,
    metaDescription: content.metaDescription as string | undefined,
    metaKeywords: content.metaKeywords as string | undefined,
    canonicalUrl: content.canonicalUrl as string | undefined,
    ogTitle: content.ogTitle as string | undefined,
    ogDescription: content.ogDescription as string | undefined,
    ogImage: content.ogImage as string | undefined,
    ogType: content.ogType as string | undefined,
    pageLayout: content.pageLayout as string | undefined,
    segment: content.segment as string | undefined,
    ueEnabled: AEM_ENV !== "prod",
    ":type": (content["sling:resourceType"] as string) ?? "",
  };
}
