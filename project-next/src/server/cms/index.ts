/**
 * CMS Abstraction Layer
 *
 * Fornece uma interface unificada para acessar dados de página, assets e
 * funcionalidades de editor visual, independentemente do CMS backend.
 *
 * O adaptador CMS ativo é selecionado via variável de ambiente CMS_PROVIDER
 * e registrado na função getAdapter(). O resultado é exposto através das
 * funções exportadas abaixo, que devem ser usadas por todo o código que
 * precisa interagir com o CMS.
 *
 */

import { cache } from "react";

// ─── Editor abstraction re-exports ───────────────────────────────────────────
export { getEditorProps } from "@/server/editor/props";
export type { EditorPropsConfig } from "@/server/editor/props";
import { aemAdapter } from "./aem-adapter";
import type { CMSAdapter } from "./adapter";
import type { NormalizedPage } from "@/common/types/page";

// ─── Adapter selection ───────────────────────────────────────────────────────
// CMS_PROVIDER env var seleciona o adaptador de conteúdo na inicialização.
// Default: "aem" (o único adaptador hoje). Quando um novo CMS for adicionado,
// registre seu adaptador aqui atrás de um novo case.

function getAdapter(): CMSAdapter {
  const provider = process.env.CMS_PROVIDER ?? "aem";
  switch (provider) {
    case "aem":
      return aemAdapter;
    default:
      throw new Error(
        `[content] Unknown CMS_PROVIDER: "${provider}". ` +
          `Valid values: "aem".`,
      );
  }
}

const adapter = getAdapter();

// ─── Public API ──────────────────────────────────────────────────────────────
// Todas as operações de conteúdo DEVEM passar por essas funções.
// Nenhum consumidor deve importar diretamente de "@/server/aem/*".

/**
 * Busca os dados de uma página via CMS adapter.
 *
 * Usa React.cache() para deduplicar chamadas dentro do mesmo render tree.
 * O Next.js chama generateMetadata() e o componente de página separadamente,
 * e ambos invocam getPage(path) com o mesmo argumento. Sem cache(), isso
 * resultaria em duas requisições HTTP por render de página.
 *
 * @returns NormalizedPage | null (null = página não encontrada)
 */
export const getPage = cache(
  async (path: string): Promise<NormalizedPage | null> => {
    return adapter.getPage(path);
  },
);

/**
 * Verifica se existe redirect configurado para o pathname.
 *
 * @returns URL de destino ou null (null = sem redirect)
 */
export async function getRedirect(pathname: string): Promise<string | null> {
  return adapter.getRedirect(pathname);
}

/**
 * Constrói URL pública para um asset gerenciado pelo CMS.
 * Ex: path DAM interno → URL proxiada via /api/content
 */
export function buildAssetUrl(assetRef: string): string {
  return adapter.buildAssetUrl(assetRef);
}

/**
 * Retorna headers de autenticação para chamadas ao CMS backend.
 *
 * Usado pelo proxy de assets (api/content) e qualquer outra rota
 * que precise autenticar contra o CMS em nome do usuário.
 *
 * Para CMS providers sem autenticação, retorna objeto vazio.
 */
export async function getAuthHeaders(): Promise<HeadersInit> {
  return adapter.getAuthHeaders();
}
