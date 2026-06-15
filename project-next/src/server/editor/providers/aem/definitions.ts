/**
 * Constrói dinamicamente as definições de componentes, modelos e filtros
 * para o Universal Editor, a partir do auto-registry de componentes.
 *
 * Usa o pathway Pages (plugins.aem.page): componentes são nós JCR filhos
 * de jcr:content/root — padrão Adobe AEM.
 */

import { getAllComponents } from "@/common/sites/auto-registry";
import type { ComponentDefinition, ComponentField } from "@/common/types/aem";

const RESOURCE_TYPE_BASE = "portal-banco-bradesco/components/sections";

// ─── Component Definition ────────────────────────────────────────────────────

interface UEPagePlugin {
  resourceType: string;
  template: Record<string, unknown>;
}

interface UEPageComponent {
  title: string;
  id: string;
  description?: string;
  plugins: {
    aem: {
      page: UEPagePlugin;
    };
  };
}

interface UEComponentGroup {
  title: string;
  id: string;
  components: UEPageComponent[];
}

interface UEComponentDefinitionResponse {
  groups: UEComponentGroup[];
  page: {
    resourceType: string;
    model: string;
  };
}

/**
 * Retorna o valor default para um campo no template JCR do componente.
 * Multifield usa sub-nós — não há valor default no template.
 */
function fieldDefaultValue(field: ComponentField): unknown | undefined {
  switch (field.type) {
    case "boolean":
      return false;
    case "number":
      return 0;
    case "multifield":
      // Sub-nós JCR não têm default no template do UE
      return undefined;
    default:
      return "";
  }
}

/**
 * Converte ComponentDefinition[] para o formato component-definition
 * do Universal Editor (Pages pathway).
 *
 * @param allowedGroups - Se informado, filtra somente componentes desses grupos.
 *                        Array vazio = sem restrição (retorna todos).
 */
export function buildUEComponentDefinitions(
  allowedGroups?: string[],
): UEComponentDefinitionResponse {
  let definitions: ComponentDefinition[] = getAllComponents();

  if (allowedGroups && allowedGroups.length > 0) {
    definitions = definitions.filter((def) =>
      allowedGroups.includes(def.group),
    );
  }

  // Agrupa por group
  const groupMap = new Map<string, ComponentDefinition[]>();
  for (const def of definitions) {
    const existing = groupMap.get(def.group) ?? [];
    groupMap.set(def.group, [...existing, def]);
  }

  const groups: UEComponentGroup[] = [];

  for (const [group, defs] of groupMap) {
    const components: UEPageComponent[] = defs.map((def) => {
      // ── Pages (JCR) pathway ─────────────────────────────────────────────────
      // Template: sectionType + version + defaults de cada field.
      // IMPORTANTE: "version" deve estar no template para que o nó JCR criado
      // pelo UE já nasça com a versão correta. Sem isso, o Sling Model usa o
      // fallback "v1" para qualquer componente inserido — inclusive v2, v3…
      const template: Record<string, unknown> = {
        sectionType: def.name,
        version: def.version,
        componentGroup: def.group,
      };
      for (const field of def.fields) {
        if (field.type === "multifield") {
          // Array flat: valor inicial vazio. O UE serializa os itens como
          // propriedade JSON do nó da seção — não usa sub-nós JCR.
          template[field.name] = [];
        } else {
          const defaultVal = fieldDefaultValue(field);
          if (defaultVal !== undefined) {
            template[field.name] = defaultVal;
          }
        }
      }

      return {
        title: `${def.title} (${def.version})`,
        id: `${def.group}--${def.name}-${def.version}`,
        description: def.description,
        plugins: {
          aem: {
            page: {
              resourceType: `${RESOURCE_TYPE_BASE}/${def.name}`,
              template,
            },
          },
        },
      };
    });

    groups.push({
      title: group,
      id: group.replace(/\//g, "-"),
      components,
    });
  }

  return {
    groups,
    page: {
      resourceType: "portal-banco-bradesco/components/page",
      model: "page",
    },
  };
}

// ─── Sub-item component picker helper ────────────────────────────────────────

/**
 * Gera as entradas de componentes UE para sub-items (ex: faq-item).
 * Sub-items aparecem no picker apenas quando o container tem o filtro correto.
 */
export function buildUESubItemComponentDefinitions(): UEComponentDefinitionResponse {
  const definitions: ComponentDefinition[] = getAllComponents();

  const subItemGroups: UEComponentGroup[] = [];
  const seenSubItems = new Set<string>();

  for (const def of definitions) {
    for (const subItem of def.subItems ?? []) {
      if (seenSubItems.has(subItem.id)) continue;
      seenSubItems.add(subItem.id);

      // Template do sub-item: só os campos (sem sectionType/version)
      const template: Record<string, unknown> = {
        "jcr:primaryType": "nt:unstructured",
      };
      for (const field of subItem.fields) {
        template[field.name] =
          field.type === "boolean" ? false : field.type === "number" ? 0 : "";
      }

      const groupId = `${def.group}-items`;
      let group = subItemGroups.find((g) => g.id === groupId);
      if (!group) {
        group = { title: `${def.group} (items)`, id: groupId, components: [] };
        subItemGroups.push(group);
      }
      group.components.push({
        title: subItem.title,
        id: subItem.id,
        plugins: {
          aem: {
            page: {
              resourceType: `portal-banco-bradesco/components/items/${subItem.id}`,
              template,
            },
          },
        },
      });
    }
  }

  return {
    groups: subItemGroups,
    page: {
      resourceType: "portal-banco-bradesco/components/page",
      model: "page",
    },
  };
}

// ─── Model Definition ────────────────────────────────────────────────────────

interface UEModelField {
  component: string;
  name: string;
  label: string;
  valueType?: string;
  value?: unknown;
  /** Texto de ajuda exibido como tooltip (ícone ℹ️) ao lado do label do campo no painel do UE */
  description?: string;
  /** Opções para campos do tipo select */
  options?: { name: string; value: string }[];
  /** Campos filhos inline — usado quando o multifield não tem model reference */
  fields?: UEModelField[];
  /**
   * Quando true, o UE renderiza o field como lista expansível com botão "+".
   * Obrigatório para component: "multifield" funcionar corretamente.
   */
  multi?: boolean;
  /**
   * Referência ao modelo de cada sub-item do multifield (ex: "faq-item").
   * Quando presente, o UE renderiza cada item como componente editável separado
   * com botão "+" e "Editar", sem expandir campos inline.
   */
  model?: string;
  /** Condição JSON Logic para exibir/ocultar o campo dinamicamente no UE */
  condition?: Record<string, unknown>;
  /** Validação adicional do UE (rootPath, regExp, etc.) */
  validation?: Record<string, unknown>;
  /** Filtro opcional de picker propagado para o Universal Editor */
  filter?: Record<string, unknown>;
  /** Path base opcional para pickers */
  path?: string;
}

interface UEModel {
  id: string;
  fields: UEModelField[];
}

/**
 * Mapeia o tipo do ComponentField para o componente UE do model-definition.
 */
function mapFieldToUEComponent(field: ComponentField): UEModelField {
  const result = mapFieldToUEComponentInner(field);
  if (field.condition) {
    result.condition = field.condition;
  }
  if (field.description) {
    result.description = field.description;
  }
  // Propaga filter.path como validation.rootPath (formato esperado pelo UE)
  if (field.filter?.path) {
    result.validation = {
      ...(result.validation ?? {}),
      rootPath: field.filter.path,
    };
  }
  if (field.filter) {
    result.filter = field.filter;
  }
  if (field.path) {
    result.path = field.path;
  }
  if (field.model) {
    result.model = field.model;
  }
  return result;
}

function logLegacyReferenceField(field: ComponentField): void {
  console.warn(
    `[UE Mapping] Legacy "reference" field detected: ${field.name}. ` +
      `Please migrate to "asset", "content", "fragment" or ` +
      `"experience-fragment".`,
  );
}

function mapFieldToUEComponentInner(field: ComponentField): UEModelField {
  switch (field.type) {
    case "text":
    case "link":
      return {
        component: "text",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: "",
      };
    case "richtext":
      // Sem `value: ""` — o UE carrega do JCR. Com value padrão, ao re-editar
      // um item de container, o UE pode usar o default vazio em vez do valor JCR.
      return {
        component: "richtext",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "asset":
      return {
        component: "reference",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "content":
      return {
        component: "aem-content",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "fragment":
      return {
        component: "aem-content-fragment",
        name: field.name,
        label: field.label,
        valueType: "string",
        ...(field.model ? { model: field.model } : {}),
      };
    case "experience-fragment":
      return {
        component: "aem-experience-fragment",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "reference":
      logLegacyReferenceField(field);
      return {
        component: "aem-content",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "boolean":
      return {
        component: "boolean",
        name: field.name,
        label: field.label,
        valueType: "boolean",
        value: false,
      };
    case "number":
      return {
        component: "number",
        name: field.name,
        label: field.label,
        valueType: "number",
        value: 0,
      };
    case "select":
      return {
        component: "select",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: field.options?.[0]?.value ?? "",
        options:
          field.options?.map((o) => ({ name: o.label, value: o.value })) ?? [],
      };
    case "textarea":
      return {
        component: "textarea",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: "",
      };
    case "multiselect":
      return {
        component: "multiselect",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: "",
        options:
          field.options?.map((o) => ({ name: o.label, value: o.value })) ?? [],
      };
    case "checkbox-group":
      return {
        component: "checkbox-group",
        name: field.name,
        label: field.label,
        valueType: "string[]",
        options:
          field.options?.map((o) => ({ name: o.label, value: o.value })) ?? [],
      };
    case "radio-group":
      return {
        component: "radio-group",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: field.options?.[0]?.value ?? "",
        options:
          field.options?.map((o) => ({ name: o.label, value: o.value })) ?? [],
      };
    case "aem-content":
      return {
        component: "aem-content",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: "",
      };
    case "aem-tag":
      return {
        component: "aem-tag",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "aem-content-fragment":
      return {
        component: "aem-content-fragment",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "aem-experience-fragment":
      return {
        component: "aem-experience-fragment",
        name: field.name,
        label: field.label,
        valueType: "string",
      };
    case "date-time":
      return {
        component: "date-time",
        name: field.name,
        label: field.label,
        valueType: "date",
      };
    case "container":
      return {
        component: "container",
        name: field.name,
        label: field.label,
        fields: (field.fields ?? []).map((f) =>
          mapFieldToUEComponent(f as ComponentField),
        ),
      };
    case "tab":
      return {
        component: "tab",
        name: field.name,
        label: field.label,
      };
    case "multifield":
      // O UE não tem component "multifield" — usa "container" com multi: true
      // Ref: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/developing/universal-editor/field-types
      // IMPORTANTE: NÃO definir valueType aqui — com valueType: "string[]" o UE
      // serializa cada item como string JSON no JCR, o que impede o richtext de
      // carregar o valor existente ao re-editar, causando perda de dados.
      return {
        component: "container",
        name: field.name,
        label: field.label,
        multi: true,
        // Campos internos — cada item do multifield tem esses campos
        fields: (field.fields ?? []).map((f) =>
          mapFieldToUEComponent(f as ComponentField),
        ),
      };
    default:
      return {
        component: "text",
        name: field.name,
        label: field.label,
        valueType: "string",
        value: "",
      };
  }
}

/**
 * Gera o model-definition a partir de todas as definições registradas.
 *
 * Componentes com múltiplas versões são agrupados em um único modelo.
 * Um campo select "Versão" é injetado automaticamente.
 *
 * Para nomes únicos (um só grupo), o id do modelo é o nome simples
 * (ex: "faq") — mantendo backward-compatibility.
 *
 * Quando o mesmo nome existe em grupos diferentes (ex: "hero-banner" em
 * experience E trabalheconosco), cada grupo gera seu próprio modelo com
 * id qualificado: "${group}--${name}" (ex: "experience--hero-banner").
 * Componentes nesses grupos devem usar data-aue-model="${group}--${name}".
 */
export function buildUEModelDefinitions(): UEModel[] {
  const definitions: ComponentDefinition[] = getAllComponents();

  const byModelId = new Map<string, ComponentDefinition[]>();
  for (const def of definitions) {
    const defs = byModelId.get(def.modelId) ?? [];
    defs.push(def);
    byModelId.set(def.modelId, defs);
  }

  const sectionModels = [...byModelId.entries()].flatMap(([modelId, defs]) => {
    // Mescla campos de todas as versões, sem duplicatas (first-wins por nome)
    const fieldMap = new Map<string, UEModelField>();
    for (const def of defs) {
      for (const field of def.fields) {
        if (!fieldMap.has(field.name)) {
          fieldMap.set(field.name, mapFieldToUEComponent(field));
        }
      }
    }

    // Ordena versões para que o select fique consistente
    const sortedVersions = [...defs]
      .sort((a, b) =>
        a.version.localeCompare(b.version, undefined, { numeric: true }),
      )
      .map((d) => ({ name: d.version, value: d.version }));

    const versionField: UEModelField = {
      component: "select",
      name: "version",
      label: "Versão do componente",
      valueType: "string",
      value: sortedVersions[0]?.value ?? "v1",
      options: sortedVersions,
    };

    return [
      {
        id: modelId,
        fields: [...fieldMap.values(), versionField],
      },
    ];
  });

  // Modelos para sub-items (ex: faq-item)
  const subItemModels: UEModel[] = [];
  for (const def of definitions) {
    for (const subItem of def.subItems ?? []) {
      if (subItemModels.some((m) => m.id === subItem.id)) continue;
      subItemModels.push({
        id: subItem.id,
        fields: subItem.fields.map((f) =>
          mapFieldToUEComponent(f as ComponentField),
        ),
      });
    }
  }

  // Grupos disponíveis — derivados das definições de componentes para popular o multiselect
  const allGroups = [...new Set(definitions.map((def) => def.group))].sort();

  // Modelo de propriedades da página — espelha os campos da dialog de página do AEM.
  // Definido aqui (global endpoint) para sobreviver à substituição do script src async
  // que o UE faz ao processar múltiplos model+json scripts.
  const pageMetaModel: UEModel = {
    id: "page-meta",
    fields: [
      // ── Aba: Geral ──────────────────────────────────────────────────────
      { component: "tab", name: "tab-geral", label: "Geral" },
      {
        component: "text",
        name: "pageTitle",
        label: "Título da Página",
        valueType: "string",
        value: "",
        description: "Exibido no título da janela do browser.",
      },
      {
        component: "textarea",
        name: "description",
        label: "Descrição",
        valueType: "string",
      },
      {
        component: "text",
        name: "gtmContainerId",
        label: "GTM Container ID",
        valueType: "string",
        value: "",
        description: "Ex: GTM-XXXXXXX",
      },
      {
        component: "boolean",
        name: "showBIA",
        label: "Exibir BIA",
        valueType: "boolean",
        value: false,
        description: "Exibe o botão flutuante do assistente virtual BIA.",
      },
      // ── Aba: SEO & Social ─────────────────────────────────────────────────────────
      { component: "tab", name: "tab-seo", label: "SEO & Social" },
      {
        component: "text",
        name: "metaTitle",
        label: "Título SEO",
        valueType: "string",
        value: "",
        description:
          "Exibido nos resultados de busca. Se vazio, usa o Título da Página.",
      },
      {
        component: "textarea",
        name: "metaDescription",
        label: "Descrição SEO",
        valueType: "string",
        description:
          "Resumo exibido nos resultados de busca (recomendado: até 160 caracteres).",
      },
      {
        component: "text",
        name: "metaKeywords",
        label: "Palavras-chave SEO",
        valueType: "string",
        value: "",
        description: "Separadas por vírgula.",
      },
      {
        component: "text",
        name: "canonicalUrl",
        label: "URL Canônica",
        valueType: "string",
        value: "",
        description: "Deixe vazio para usar a URL atual da página.",
      },
      {
        component: "text",
        name: "ogTitle",
        label: "Título Open Graph",
        valueType: "string",
        value: "",
        description:
          "Título ao compartilhar em redes sociais. Se vazio, usa o Título SEO.",
      },
      {
        component: "textarea",
        name: "ogDescription",
        label: "Descrição Open Graph",
        valueType: "string",
        description:
          "Descrição ao compartilhar. Se vazio, usa a Descrição SEO.",
      },
      {
        component: "aem-content",
        name: "ogImage",
        label: "Imagem Open Graph",
        valueType: "string",
        description: "Imagem ao compartilhar (recomendado: 1200×630px).",
      },
      {
        component: "select",
        name: "ogType",
        label: "Tipo Open Graph",
        valueType: "string",
        value: "website",
        options: [
          { name: "Website", value: "website" },
          { name: "Artigo", value: "article" },
        ],
      },
      // ── Aba: Layout ──────────────────────────────────────────────────────
      { component: "tab", name: "tab-layout", label: "Layout" },
      {
        component: "select",
        name: "segment",
        label: "Segmento Visual",
        valueType: "string",
        value: "classic",
        options: [
          { name: "Classic", value: "classic" },
          { name: "Exclusive", value: "exclusive" },
          { name: "Prime", value: "prime" },
          { name: "Principal", value: "principal" },
          { name: "Private", value: "private" },
          { name: "Pessoa Jurídica", value: "pessoajuridica" },
          { name: "Corporate", value: "corporate" },
          { name: "Landing Page", value: "landingpage" },
          { name: "Next", value: "next" },
          { name: "Blog Tech", value: "blogtech" },
        ],
      },
      {
        component: "select",
        name: "dsMode",
        label: "Design System",
        valueType: "string",
        value: "none",
        description:
          "Define o que é carregado do Design System Bradesco nesta página.",
        options: [
          { name: "Não usar", value: "none" },
          { name: "Somente Tokens (CSS)", value: "tokens-only" },
          { name: "Completo (CSS + JS)", value: "full" },
        ],
      },
      {
        component: "select",
        name: "dsVersion",
        label: "Versão do Design System",
        valueType: "string",
        value: "1.33.6",
        description: "Versão do DS Liquid carregada nesta página.",
        condition: { "!==": [{ var: "dsMode" }, "none"] },
        options: [
          { name: "1.33.6", value: "1.33.6" },
          { name: "1.34.0", value: "1.34.0" },
          { name: "1.35.0", value: "1.35.0" },
          { name: "1.36.0", value: "1.36.0" },
        ],
      },
      // Header / Footer
      {
        component: "select",
        name: "hfShow",
        label: "Header/Footer — Exibir",
        valueType: "string",
        value: "both",
        options: [
          { name: "Header e Footer", value: "both" },
          { name: "Somente Header", value: "header" },
          { name: "Somente Footer", value: "footer" },
          { name: "Nenhum", value: "none" },
        ],
      },
      {
        component: "select",
        name: "hfType",
        label: "Header/Footer — Tipo",
        valueType: "string",
        value: "classic",
        options: [
          { name: "Classic", value: "classic" },
          { name: "Exclusive", value: "exclusive" },
          { name: "Prime", value: "prime" },
          { name: "Principal", value: "principal" },
          { name: "Private", value: "private" },
          { name: "Pessoa Jurídica", value: "pessoajuridica" },
          { name: "Corporate", value: "corporate" },
          { name: "Landing Page", value: "landingpage" },
          { name: "Next", value: "next" },
          { name: "Blog Tech", value: "blogtech" },
        ],
      },
      {
        component: "select",
        name: "hfProduct",
        label: "Header/Footer — Produto",
        valueType: "string",
        value: "",
        description: "Produto para personalização do header/footer.",
        options: [
          { name: "(nenhum)", value: "" },
          { name: "Imóveis", value: "imoveis" },
          { name: "Consórcios", value: "consorcios" },
          { name: "Cartões", value: "cartoes" },
        ],
      },
      // ── Aba: Seções ──────────────────────────────────────────────────────
      { component: "tab", name: "tab-secoes", label: "Seções" },
      {
        component: "multiselect",
        name: "componentGroups",
        label: "Grupos de Componentes",
        valueType: "string[]",
        description:
          "Define quais grupos de componentes ficam disponíveis no picker ao inserir seções nesta página.",
        options: allGroups.map((g) => ({ name: g, value: g })),
      },
    ],
  };

  return [...sectionModels, ...subItemModels, pageMetaModel];
}

// ─── Filter Definition ───────────────────────────────────────────────────────

interface UEFilter {
  id: string;
  components: string[];
}

/**
 * Gera o filter-definition com todos os componentes registrados
 * incluídos no filtro "page-sections" + filtros de sub-items.
 */
export function buildUEFilterDefinitions(): UEFilter[] {
  return buildUEFilterForGroups([]);
}

/**
 * Gera o filtro "page-sections" restrito aos grupos informados.
 *
 * Use em page.tsx para injetar um script inline que sobrescreve o filtro
 * global (gerado por buildUEFilterDefinitions) com apenas os componentes
 * pertencentes aos componentGroups daquela página específica.
 *
 * O UE processa todos os <script type="application/vnd.adobe.aue.filter+json">
 * no DOM em ordem — o último com mesmo id vence. Como o script inline é
 * renderizado após o global carregado em layout.tsx, ele tem precedência.
 *
 * @param groups - Lista de groups da página (ex: ["html/_shared", "html/corporate"]).
 *                 Array vazio = sem restrição (retorna todos os componentes).
 */
export function buildUEFilterForGroups(groups: string[]): UEFilter[] {
  const definitions: ComponentDefinition[] = getAllComponents();

  // Array vazio = sem restrição (fallback para o filtro global)
  const allowed =
    groups.length > 0
      ? definitions.filter((def) => groups.includes(def.group))
      : definitions;

  const componentIds = allowed.map(
    (def) => `${def.group}--${def.name}-${def.version}`,
  );

  const filters: UEFilter[] = [
    { id: "page-sections", components: componentIds },
  ];

  // Um filtro por sub-item (ex: { id: "faq-item", components: ["faq-item"] })
  const seenSubItems = new Set<string>();
  for (const def of allowed) {
    for (const subItem of def.subItems ?? []) {
      if (!seenSubItems.has(subItem.id)) {
        seenSubItems.add(subItem.id);
        filters.push({ id: subItem.id, components: [subItem.id] });
      }
    }
  }

  return filters;
}

/**
 * Constrói a component-definition completa (seções + sub-items merged),
 * opcionalmente filtrada pelos grupos da página.
 *
 * Use em page.tsx para injetar um script inline que sobrescreve o script
 * global do layout.tsx — garantindo que o picker do UE exiba apenas os
 * componentes autorizados para a página.
 */
export function buildUEFullComponentDefinitions(
  allowedGroups?: string[],
): UEComponentDefinitionResponse {
  const componentDefs = buildUEComponentDefinitions(allowedGroups);
  const subItemDefs = buildUESubItemComponentDefinitions();
  return {
    ...componentDefs,
    groups: [...componentDefs.groups, ...subItemDefs.groups],
  };
}

// ─── Component Groups ────────────────────────────────────────────────────────

/**
 * Retorna a lista de grupos únicos de componentes registrados.
 * Útil para popular pickers de grupo e validar groups no editor.
 */
export function buildUEComponentGroups(): string[] {
  const definitions: ComponentDefinition[] = getAllComponents();
  const groups = [...new Set(definitions.map((def) => def.group))].sort();
  return groups;
}

// ─── Test-only exports (field mapping contract) ────────────────────────────

export const __UE_TEST_ONLY__ = {
  mapFieldToUEComponent,
};
