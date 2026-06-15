/**
 * CMS Editor Abstraction
 *
 * Proporciona uma maneira agnóstica de CMS para anotar elementos DOM para edição visual.
 * Quando CMS_PROVIDER é "aem", mapeia para os atributos data-aue-* do Adobe Universal Editor.
 * Retorna um objeto vazio para qualquer outro provedor, garantindo zero impacto no DOM fora do AEM.
 *
 * Uso típico:
 *   <div {...getEditorProps({ resource: _path, type: "component", model: "my-model" })} />
 *
 * @see docs/EDITOR_ABSTRACTION.md for full documentation.
 */

type EditorType =
  | "component"
  | "container"
  | "text"
  | "richtext"
  | "media"
  | "boolean"
  | "reference";

export interface EditorPropsConfig {
  /** Content path identifier (e.g. JCR node path in AEM). */
  resource?: string;
  /** Editor model ID for the side panel (e.g. "global--faq"). */
  model?: string;
  /** Human-readable label shown in the editor UI. */
  label?: string;
  /** Editable property/field name (e.g. "title", "image"). */
  prop?: string;
  /** Element role for the editor. */
  type?: EditorType;
  /** Filter restricting which child components can be inserted. */
  filter?: string;
}

/**
 * Retorna os atributos de dados do editor CMS para o provedor ativo.
 *
 * - AEM → atributos `data-aue-*` do Adobe Universal Editor
 * - Outros provedores → objeto vazio (sem efeitos colaterais no DOM)
 *
 * O valor de `resource` é automaticamente prefixado com o
 * esquema URN específico do provedor (`urn:aemconnection:` para AEM).
 *
 * @example
 * // Root component annotation
 * <section {...getEditorProps({ resource: _path, type: "component", model: MODEL_ID, label: "Hero" })}>
 *
 * @example
 * // Editable field annotation
 * <h1 {...getEditorProps({ prop: "title", type: "text", label: "Titulo" })}>
 */
export function getEditorProps(
  config: EditorPropsConfig,
): Record<string, string | undefined> {
  const provider = process.env.CMS_PROVIDER ?? "aem";
  if (provider !== "aem") return {};

  const props: Record<string, string | undefined> = {};

  if (config.resource != null) {
    props["data-aue-resource"] = `urn:aemconnection:${config.resource}`;
  }
  if (config.model) props["data-aue-model"] = config.model;
  if (config.label) props["data-aue-label"] = config.label;
  if (config.prop) props["data-aue-prop"] = config.prop;
  if (config.type) props["data-aue-type"] = config.type;
  if (config.filter) props["data-aue-filter"] = config.filter;

  return props;
}
