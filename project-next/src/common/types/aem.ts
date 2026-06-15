// ─── Page ────────────────────────────────────────────────────────────────────

export interface PortalPage {
  // Identificação
  path: string;
  title: string;
  pageTitle?: string;
  description?: string;
  favicon?: string;

  // GTM
  gtmContainerId?: string;

  // Componentes
  componentGroups: string[];
  sections: SectionData[];

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;

  // Open Graph
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;

  // Layout / Design System
  /** Tipo de layout definido no template: "default" | "interna" | "produto" etc. */
  pageLayout?: string;
  /** Segmento visual da página: "classic" | "prime" | "corporate" etc. */
  segment?: string;
  useDesignSystem?: boolean;
  dsVersion?: string;

  // Header / Footer
  hfType?: string;
  hfShow?: string;
  hfProduct?: string;

  // BIA (assistente virtual)
  showBIA?: boolean;

  // Design System
  /**
   * Modo de carregamento do Design System Liquid na página.
   * - "none": nenhum asset DS é carregado.
   * - "tokens-only": carrega apenas os CSS (reset + design-system). Ideal para páginas que usam apenas tokens visuais.
   * - "full": carrega CSS + JS. Necessário para componentes Web Component do DS.
   * Quando ausente, o fallback usa `useDesignSystem` para compatibilidade com conteúdo legado.
   */
  dsMode?: "none" | "tokens-only" | "full";

  // Universal Editor
  ueEnabled?: boolean;
  ueUrl?: string;

  // Sling type
  ":type": string;
}

// ─── Section ─────────────────────────────────────────────────────────────────

export interface SectionData {
  /** Path do nó JCR da seção — usado como ID e para urn:aemconnection */
  id: string;
  /** Tipo em kebab-case (ex: "hero") — corresponde a sectionType no JCR */
  type: string;
  /** Versão do componente (ex: "v1") */
  version: string;
  /** Dados do nó JCR */
  data: Record<string, unknown>;
}

// ─── Component Definition ────────────────────────────────────────────────────
// Tipos de componente agora vivem em @/common/types/component.
// Re-exportados aqui para compatibilidade com importações existentes.
export type {
  ComponentDefinition,
  ComponentSubItem,
  ComponentFieldType,
  ComponentFieldFilter,
  ComponentField,
} from "@/common/types/component";
