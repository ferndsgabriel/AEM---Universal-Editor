// ─── Normalized Page ─────────────────────────────────────────────────────────
// Contrato de página agnóstico ao CMS. Qualquer provedor de conteúdo (AEM, Contentful, etc.)
// deve produzir esta forma. A camada de renderização depende apenas desta interface.
//
// Os nomes dos campos são mantidos planos para preservar o contrato existente do consumidor.
// Campos específicos do portal são opcionais — o boilerplate simplesmente os ignora.

export interface NormalizedSection {
  /** Identificador único da seção (ex. caminho do nó JCR no AEM) */
  id: string;
  /** Tipo de componente em kebab-case (ex. "hero") */
  type: string;
  /** Versão do componente (ex. "v1") */
  version: string;
  /** Dados brutos da seção */
  data: Record<string, unknown>;
}

export interface NormalizedPage {
  // ── Identity ────────────────────────────────────────────────────────────────
  path: string;
  title: string;
  pageTitle?: string;
  description?: string;
  favicon?: string;

  // ── Components ──────────────────────────────────────────────────────────────
  componentGroups: string[];
  sections: NormalizedSection[];

  // ── SEO ─────────────────────────────────────────────────────────────────────
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;

  // ── Open Graph ──────────────────────────────────────────────────────────────
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;

  // ── Layout ──────────────────────────────────────────────────────────────────
  pageLayout?: string;

  // ── Design System ───────────────────────────────────────────────────────────
  segment?: string;
  useDesignSystem?: boolean;
  dsVersion?: string;
  dsMode?: "none" | "tokens-only" | "full";

  // ── Header / Footer ─────────────────────────────────────────────────────────
  hfType?: string;
  hfShow?: string;
  hfProduct?: string;

  // ── GTM ─────────────────────────────────────────────────────────────────────
  gtmContainerId?: string;

  // ── Virtual assistant ───────────────────────────────────────────────────────
  showBIA?: boolean;

  // ── Editor integration (CMS-agnostic) ────────────────────────────────────────
  editor?: EditorConfig;
  /** Caminho resolvido pelo adapter para o nó de conteúdo da página (ex. jcr:content no AEM). */
  editorContentPath?: string;
  /** Caminho resolvido pelo adapter para o nó do contêiner da página (ex. jcr:content/root no AEM). */
  editorContainerPath?: string;
}

/**
 * Configuração do editor agnóstica ao CMS.
 * Cada adapter mapeia seus campos específicos do provedor para esta forma.
 */
export interface EditorConfig {
  /** Indica se a edição visual está habilitada para esta página. */
  enabled: boolean;
  /** URL do serviço de editor (ex. endpoint do Universal Editor). */
  serviceUrl?: string;
}
