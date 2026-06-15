/**
 * Editor Plugin Interface
 *
 * Define o contrato para integrações do editor visual.
 * Cada provedor de CMS pode implementar seu próprio plugin de editor
 * (por exemplo, AEM Universal Editor, Contentful Live Preview).
 *
 * O plugin é selecionado na inicialização com base na variável de ambiente CMS_PROVIDER.
 * Quando nenhum editor está disponível, o plugin noop retorna valores padrão seguros.
 *
 * @see ./aem-editor.ts  — Implementação do AEM Universal Editor
 * @see ./noop-editor.ts — Fallback no-op para provedores não-AEM
 */

export interface EditorPlugin {
  /** Se este plugin de editor está ativo. */
  isEnabled(): boolean;

  /**
   * Definições de componentes para o seletor de componentes do editor.
   * @param allowedGroups — Se fornecido, apenas componentes desses grupos.
   *   Array vazio = sem restrição (todos os componentes).
   */
  getComponentDefinitions(allowedGroups?: string[]): unknown;

  /** Definições de sub-itens de componentes (por exemplo, itens de FAQ). */
  getSubItemComponentDefinitions(): unknown;

  /**
   * Definições completas de componentes (seções mescladas + sub-itens).
   * Usado por page.tsx para scripts inline escopados aos grupos da página.
   */
  getFullComponentDefinitions(allowedGroups?: string[]): unknown;

  /** Definições de modelo/campo para o painel lateral do editor. */
  getModelDefinitions(): unknown[];

  /** Definições de filtro restringindo quais componentes podem ser inseridos. */
  getFilterDefinitions(): unknown[];

  /**
   * Definições de filtro restritas a grupos específicos.
   * Usado por page.tsx para escopar o seletor por página.
   */
  getFilterForGroups(groups: string[]): unknown[];

  /** Nomes de grupos de componentes disponíveis. */
  getComponentGroups(): string[];
}
