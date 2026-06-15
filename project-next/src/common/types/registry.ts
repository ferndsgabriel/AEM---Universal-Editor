/**
 * Tipos para o sistema de registry de componentes gerado automaticamente.
 *
 * Os arquivos em `src/common/generated/registry/` são gerados por
 * `scripts/generate-component-registries.ts` e usam esses tipos.
 */

import type { ComponentDefinition } from "@/common/types/aem";

/** Props genéricas de qualquer componente. */
export type AnyData = Record<string, unknown>;

/**
 * Função de transformação de dados AEM → props do componente React.
 *
 * Responsabilidades típicas:
 *   - normalização de campos (fallback de valores)
 *   - renomeação (ex: AEM usa "ctaLabel", componente usa "ctaText")
 *   - transformações de formato (datas, URLs, referências)
 *
 * O mapper DEVE ser o default export de `mapper.ts` no diretório do componente.
 */
export type MapperFn = (data: AnyData) => AnyData;

/** Loader dinâmico para mapper (code-splitting). */
export type MapperLoader = () => Promise<{ default: MapperFn }>;

/** Função que carrega um componente React de forma lazy (code-splitting). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComponentLoader = () => Promise<{ default: any }>;

/** Uma entrada no registry: metadados (definition) + loader dinâmico. */
export interface RegistryEntry {
  /** Definição estática do componente (metadata, campos, etc.). */
  definition: ComponentDefinition;
  /**
   * Loader dinâmico para code-splitting.
   * Sempre usa `import()` com string literal estática para
   * compatibilidade com Turbopack.
   */
  load: ComponentLoader;
  /**
   * Loader do mapper — presente somente quando existe um arquivo
   * `mapper.ts` no mesmo diretório do componente.
   *
   * O resolver aplica automaticamente:
   *   const mappedData = mapper ? mapper(section.data) : section.data;
   *
   * Ausente quando o componente não tem mapper → dados passados diretamente.
   */
  loadMapper?: MapperLoader;
}

// ─── Flat registry (novo formato) ───────────────────────────────────────────

import type { QualifiedComponentKey } from "@/common/types/registry-keys";

/**
 * Registry plano: chave qualificada "group/name@version" → RegistryEntry.
 * Garante unicidade global e resolução O(1) sem busca em cascata.
 */
export type FlatComponentRegistry = Map<QualifiedComponentKey, RegistryEntry>;

/**
 * Índice reverso: grupo → conjunto de chaves qualificadas pertencentes a ele.
 * Usado para filtrar componentes por grupo quando necessário.
 */
export type GroupIndex = Map<string, Set<QualifiedComponentKey>>;
