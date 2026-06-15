/**
 * Tipos de definição de componente — agnósticos de CMS.
 *
 * Estas interfaces descrevem a forma de um componente para fins de
 * registro, resolução e geração de schemas de editor visual.
 * Embora hoje os valores de ComponentFieldType incluam nomes de origem
 * AEM (ex: "aem-content", "aem-tag"), a interface em si é CMS-agnostic.
 *
 * Migrado de @/common/types/aem para isolar tipos de componente dos
 * tipos específicos de CMS (PortalPage/AEMPage, SectionData).
 */

// ─── Component Definition ────────────────────────────────────────────────────

export interface ComponentDefinition {
  /**
   * Identificador unico do model do Universal Editor.
   * Formato obrigatorio: "grupo--nome", com ambas as partes em kebab-case.
   */
  modelId: string;
  /** Tipo kebab-case — deve bater com SectionData.type */
  name: string;
  version: string;
  title: string;
  description: string;
  /** Deve bater com o caminho da pasta (ex: "html/_shared") */
  group: string;
  icon: string;
  fields: ComponentField[];
  /**
   * Versão mínima do Design System Liquid necessária para renderizar este componente.
   * Ex: "1.33.6" — usada para detectar incompatibilidades em desenvolvimento.
   * **Presença deste campo indica que o componente requer DS Liquid (web components JS).**
   * Componentes que NÃO usam Web Components do DS devem omitir este campo.
   */
  minDsVersion?: string;
  /**
   * Componente singleton: apenas a primeira ocorrência por página é renderizada.
   * Usado para headers, footers e outros componentes estruturais que não devem
   * aparecer duplicados mesmo que o autor adicione múltiplos nós no AEM.
   */
  singleton?: boolean;
  /**
   * Sub-componentes que vivem dentro de um campo multifield.
   * Cada entrada gera automaticamente:
   *   - Um modelo UE (para o painel de edição do item)
   *   - Um componente UE (para o picker de inserção)
   *   - Um filtro UE (campo `filterField` → apenas aceita esse sub-tipo)
   */
  subItems?: ComponentSubItem[];
}

/**
 * Define um tipo de item que vive dentro de um campo multifield.
 * Ex: item de FAQ, item de menu, item de download.
 */
export interface ComponentSubItem {
  /** ID unico do sub-componente no UE (ex: "global--faq-item") */
  id: string;
  /** Título legível no picker do UE (ex: "Item de FAQ") */
  title: string;
  /**
   * Nome do campo `multifield` pai onde este item vive.
   * Usado para vincular o filtro correto ao container.
   */
  containerField: string;
  /** Campos editáveis de cada item */
  fields: Omit<ComponentField, "fields">[];
}

export type ComponentFieldType =
  | "text" // campo de texto simples (1 linha)
  | "textarea" // área de texto (múltiplas linhas)
  | "richtext" // editor WYSIWYG
  | "boolean" // toggle/checkbox
  | "number" // campo numérico
  | "select" // dropdown seleção única
  | "multiselect" // dropdown seleção múltipla
  | "checkbox-group" // grupo de checkboxes
  | "radio-group" // grupo de radio buttons
  | "asset" // DAM asset picker (Content Advisor)
  | "content" // content picker (qualquer recurso AEM)
  | "fragment" // Content Fragment picker (semântico)
  | "experience-fragment" // Experience Fragment picker (semântico)
  | "link" // URL / path textual
  | "aem-content" // content picker (legado)
  | "aem-tag" // tag picker (cq:tags)
  | "aem-content-fragment" // Content Fragment picker (legado)
  | "aem-experience-fragment" // Experience Fragment picker (legado)
  | "date-time" // seletor de data e hora
  | "multifield" // lista de sub-itens (container com multi: true)
  | "container" // agrupador de campos
  | "tab" // separador de abas no painel
  | "reference"; // DEPRECATED: use asset/content/fragment/experience-fragment

export interface ComponentFieldFilter {
  /** Restringe seleção para um path base no repositório */
  path?: string;
  /** Restringe seleção por MIME type */
  mimeTypes?: string[];
  /** Permite chaves extras para filtros específicos do UE/AEM */
  [key: string]: unknown;
}

export interface ComponentField {
  name: string;
  label: string;
  type: ComponentFieldType;
  /** Apenas para type === 'select' */
  options?: { label: string; value: string }[];
  /**
   * Campos internos de cada item — apenas para type === 'multifield'.
   * Em JCR, cada item vira um sub-nó filho do nó pai.
   */
  fields?: Omit<ComponentField, "fields">[];
  /**
   * Para type === 'multifield': id do modelo UE de cada sub-item (ex: "global--faq-item").
   * Para type === 'fragment': model do Content Fragment (opcional).
   */
  model?: string;
  /**
   * Filtro opcional para pickers (asset/content/fragment).
   * Ex: { mimeTypes: ["image/png", "image/jpeg"], path: "/content/dam/bradesco" }
   */
  filter?: ComponentFieldFilter;
  /**
   * Atalho para path base do picker.
   * Quando informado, é propagado para o payload do UE.
   */
  path?: string;
  /**
   * Condição JSON Logic para exibir/ocultar o campo dinamicamente no UE.
   * Ex: { "===": [{ "var": "variant" }, "carousel"] }
   * Ref: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/developing/universal-editor/field-types#conditionals
   */
  condition?: Record<string, unknown>;
  /** Texto de ajuda exibido abaixo do campo no painel do UE */
  description?: string;
}
