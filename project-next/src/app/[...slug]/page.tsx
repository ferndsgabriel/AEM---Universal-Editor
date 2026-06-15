/**
 * Rota catch-all para renderização de páginas CMS via SSR.
 *
 * O caminho da página é construído a partir dos segmentos de rota.
 * Ex: /html/corporate/home → slug = ["html", "corporate", "home"] → contentPath = "html/corporate/home"
 *
 * O conteúdo da página é buscado via CMSAdapter configurado (ex: AEM adapter).
 * Se a página não for encontrada, renderiza o componente notFound() do Next.js.
 *
 * Para páginas encontradas:
 * - Resolve os componentes das seções via ComponentResolver
 * - Renderiza a página dentro do PageShell
 * - Injeta scripts inline para o editor visual (component-definition e filter)
 *
 * O editor visual é habilitado via EditorPlugin, que é verificado dinamicamente.
 * Se habilitado, as definições de componentes e filtros são injetados como JSON
 * em scripts com tipos MIME específicos, consumidos pelo editor no frontend.
 *
 * Metadata (title, description, og:image, etc.) é gerada dinamicamente a partir
 * dos campos da página, com fallback para title e descrição padrão.
 *
 * O conteúdo é renderizado com base no layout definido na página (ex: "default",
 * "full-width", etc.) e no segmento (ex: "classic", "private", etc.) para
 * permitir variações de estilo via CSS.
 *
 * Validações adicionais:
 * - Se o middleware sinalizar que a rota é malformada (ex: path traversal), renderiza 404 imediatamente.
 * - Se um componente de seção não puder ser resolvido, renderiza a seção como vazia e loga um warning (sem quebrar a página).
 *
 * Fluxo geral de requisição (veja também src/server/proxy.ts):
 *  1. Verificar redirecionamento configurado no CMS → redirect 301
 *  2. Path malformado? → 404 imediato
 *  3. Buscar página no CMS via CMSAdapter.getPage(path)
 *  4. Página não encontrada? → notFound() (404)
 *  5. Resolver componentes das seções via ComponentResolver
 *  6. Renderizar página dentro de PageShell, injetando scripts do editor se habilitado
 *
 * O proxy (src/server/proxy.ts) é responsável por classificar as requisições e
 * direcionar para esta rota catch-all ou para outros middlewares.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import React from "react";
import { getPage, buildAssetUrl } from "@/server/cms";
import {
  resolveComponent,
  resolveGroupForSection,
} from "@/server/components/resolver";
import { getSingletonTypes } from "@/common/sites/auto-registry";
import { layouts } from "@/frontend/layouts";
import type { NormalizedSection } from "@/common/types/page";

// Editor atributos agora são CMS-agnostic via getEditorProps().
// Definições de componentes/filtros do UE são controladas pelo CMS_PROVIDER.

interface SlugPageProps {
  params: Promise<{ slug: string[] }>;
}

/**
 * Constrói o path de conteúdo a partir dos segmentos de rota.
 * Ex: ["html", "corporate", "home"] → "html/corporate/home"
 */
function buildContentPath(slug: string[]): string {
  return slug.join("/");
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = buildContentPath(slug);

  let page;
  try {
    page = await getPage(path);
  } catch (error) {
    console.warn(
      `[slug/metadata] Falha ao buscar página "${path}" no CMS:`,
      error instanceof Error ? error.message : error,
    );
    return { title: "Página não encontrada" };
  }

  if (!page) {
    return { title: "Página não encontrada" };
  }

  const title = page.metaTitle ?? page.pageTitle ?? page.title;
  const description = page.metaDescription ?? page.description;
  const ogImage = page.ogImage ? buildAssetUrl(page.ogImage) : undefined;

  return {
    title,
    description,
    keywords: page.metaKeywords,
    alternates: page.canonicalUrl
      ? { canonical: page.canonicalUrl }
      : undefined,
    openGraph: {
      title: page.ogTitle ?? title,
      description: page.ogDescription ?? description,
      type: (page.ogType as "website" | "article") ?? "website",
      images: ogImage ? [ogImage] : undefined,
    },
    icons: page.favicon ? { icon: buildAssetUrl(page.favicon) } : undefined,
  };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  const path = buildContentPath(slug);

  let page;
  try {
    page = await getPage(path);
  } catch (error) {
    console.warn(
      `[slug/page] Falha ao buscar página "${path}" no CMS:`,
      error instanceof Error ? error.message : error,
    );
    notFound();
  }

  if (!page) {
    notFound();
  }

  // 3. Resolve os componentes por seção em paralelo
  const componentGroups = page.componentGroups ?? [];

  // Singleton component types — only the first occurrence is rendered.
  // Construído automaticamente a partir de definition.singleton nos componentes.
  const SINGLETON_TYPES = getSingletonTypes();
  const seenSingletons = new Set<string>();
  const uniqueSections = (page.sections ?? []).filter(
    (section: NormalizedSection) => {
      if (SINGLETON_TYPES.has(section.type)) {
        if (seenSingletons.has(section.type)) return false;
        seenSingletons.add(section.type);
      }
      return true;
    },
  );

  const sectionResults = await Promise.allSettled(
    uniqueSections.map(async (section: NormalizedSection) => {
      const explicitGroup =
        typeof section.data?.componentGroup === "string"
          ? section.data.componentGroup
          : undefined;
      const group =
        explicitGroup ??
        resolveGroupForSection(section.type, section.version, componentGroups);

      if (!group) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(
            `[slug/page] Grupo não encontrado para "${section.type}@${section.version ?? "v1"}" (path: ${path})`,
          );
        }
        return { id: section.id, element: null };
      }

      const props: Record<string, unknown> = {
        ...section.data,
        _path: section.id,
      };
      const element = await resolveComponent({
        group,
        name: section.type,
        version: section.version,
        data: props,
        context: {
          dsVersion: page.dsVersion ?? "1.33.6",
          useDesignSystem: page.useDesignSystem,
          dsMode: page.dsMode,
        },
      });
      return { id: section.id, element };
    }),
  );

  const sectionElements = sectionResults.map((result, i) => {
    if (result.status === "fulfilled") return result.value;
    console.warn(
      `[slug/page] Falha inesperada ao resolver seção "${uniqueSections[i].type}" (path: ${path}):`,
      result.reason,
    );
    return { id: uniqueSections[i].id, element: null };
  });

  // Editor inline scripts — gated behind EditorPlugin.isEnabled().
  // component-definition and filter are inline (filtered per page) so the
  // picker only shows the components allowed for this page.
  // model+json is loaded via a global endpoint (layout.tsx).
  const { editorPlugin } = await import("@/server/editor");
  const editorEnabled = editorPlugin.isEnabled();
  let editorComponentDef: unknown = null;
  let editorFilter: unknown = null;
  if (editorEnabled) {
    editorComponentDef =
      editorPlugin.getFullComponentDefinitions(componentGroups);
    editorFilter = editorPlugin.getFilterForGroups(componentGroups);
  }

  const Layout = layouts[page.pageLayout ?? "default"] ?? layouts["default"];

  return (
    <>
      {editorEnabled && editorComponentDef ? (
        <script
          type="application/vnd.adobe.aue.component+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(editorComponentDef),
          }}
        />
      ) : null}
      {editorEnabled && editorFilter ? (
        <script
          type="application/vnd.adobe.aue.filter+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(editorFilter),
          }}
        />
      ) : null}
      <Layout page={page}>
        {sectionElements.map(({ id, element }) =>
          element ? <React.Fragment key={id}>{element}</React.Fragment> : null,
        )}
      </Layout>
    </>
  );
}
