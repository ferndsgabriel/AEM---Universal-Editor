import type { NormalizedPage } from "@/common/types/page";

/**
 * Contrato para provedores de conteúdo CMS.
 *
 * Cada adaptador encapsula como um CMS específico entrega dados de página
 * e os mapeia para o contrato compartilhado NormalizedPage.
 *
 * Para adicionar um novo CMS:
 *   1. Crie um novo adaptador implementando esta interface
 *   2. Registre-o no mapa de adaptadores (src/server/content/index.ts)
 *   3. Defina a variável de ambiente CMS_PROVIDER para a chave do adaptador
 */
export interface CMSAdapter {
  /** Busca e normaliza uma página pelo caminho */
  getPage(path: string): Promise<NormalizedPage | null>;

  /**
   * Verifica se existe um redirecionamento para o pathname fornecido.
   * Retorna a URL de destino ou null se nenhum redirecionamento estiver configurado.
   */
  getRedirect(pathname: string): Promise<string | null>;

  /**
   * Constrói uma URL pública para uma referência de ativo gerenciada pelo CMS.
   * Ex.: transforma um caminho interno do DAM em uma URL pública proxy.
   */
  buildAssetUrl(assetRef: string): string;

  /**
   * Retorna os cabeçalhos de autenticação para chamadas de API do CMS.
   *
   * Usado pelo proxy de ativos (api/content) e qualquer outra rota que
   * precise autenticar contra o backend do CMS em nome do usuário.
   *
   * Adaptadores para provedores de CMS que não exigem autenticação
   * should return an empty object.
   */
  getAuthHeaders(): Promise<HeadersInit>;
}
