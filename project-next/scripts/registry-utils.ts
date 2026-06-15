/**
 * Funções utilitárias puras do gerador de registries.
 *
 * Extraídas para módulo separado para permitir importação em testes
 * sem conflito com import.meta.url do script principal.
 */

export interface DefinitionMeta {
  loaderKey: string;
  definitionImport: string;
  componentImport: string;
  varName: string;
  mapperImport?: string;
}

export interface GroupEntry {
  identifier: string;
  filename: string;
  components: DefinitionMeta[];
}

export interface ModelIdValidationResult {
  valid: boolean;
  errors: string[];
  groupPart?: string;
  namePart?: string;
}

const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Extrai o valor de uma propriedade string do bloco `ComponentDefinition`
 * de um arquivo TS via regex.
 */
export function extractStringProp(
  content: string,
  prop: string,
): string | null {
  const defStart = content.search(/:\s*ComponentDefinition\s*=\s*\{/);
  const searchContent = defStart >= 0 ? content.slice(defStart) : content;

  const literalRe = new RegExp(`\\b${prop}\\s*:\\s*["'\`]([^"'\`]+)["'\`]`);
  const literalMatch = literalRe.exec(searchContent);
  if (literalMatch) {
    return literalMatch[1];
  }

  const identifierRe = new RegExp(`\\b${prop}\\s*:\\s*([A-Za-z_$][\\w$]*)`);
  const identifierMatch = identifierRe.exec(searchContent);
  const identifier = identifierMatch?.[1];

  if (!identifier) {
    return null;
  }

  const constRe = new RegExp(
    `\\bconst\\s+${identifier}\\s*=\\s*["'\`]([^"'\`]+)["'\`]`,
  );
  const constMatch = constRe.exec(content);
  return constMatch ? constMatch[1] : null;
}

export function isKebab(value: string): boolean {
  return KEBAB_RE.test(value);
}

export function normalizeGroupToModelSegment(group: string): string {
  return group.split(/[/_]/).filter(Boolean).join("-").toLowerCase();
}

export function validateModelId(
  modelId: string,
  context: string,
): ModelIdValidationResult {
  const errors: string[] = [];

  if (!modelId.includes("--")) {
    errors.push(
      `${context}: modelId "${modelId}" deve conter separador "--" (grupo--nome)`,
    );
    return { valid: false, errors };
  }

  const parts = modelId.split("--");
  if (parts.length !== 2) {
    errors.push(
      `${context}: modelId "${modelId}" deve ter exatamente um separador "--"`,
    );
    return { valid: false, errors };
  }

  const [groupPart, namePart] = parts;

  if (!groupPart || !isKebab(groupPart)) {
    errors.push(
      `${context}: grupo "${groupPart}" em modelId "${modelId}" nao esta em kebab-case valido`,
    );
  }

  if (!namePart || !isKebab(namePart)) {
    errors.push(
      `${context}: nome "${namePart}" em modelId "${modelId}" nao esta em kebab-case valido`,
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    groupPart,
    namePart,
  };
}

/**
 * Converte um group em identificador camelCase para a export const.
 */
export function groupToIdentifier(group: string): string {
  return group
    .split(/[/_]/)
    .filter(Boolean)
    .map((part, i) =>
      i === 0
        ? part.toLowerCase()
        : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join("");
}

/**
 * Converte um group em nome de arquivo kebab-case.
 */
export function groupToFilename(group: string): string {
  return group.split(/[/_]/).filter(Boolean).join("-").toLowerCase();
}

/**
 * Gera um nome de variável único para a definição importada.
 */
export function makeVarName(
  name: string,
  version: string,
  group: string,
): string {
  const safeGroup = group.replace(/[/_]/g, "_").replace(/^_+/, "");
  const safeName = name.replace(/[^a-zA-Z0-9]/g, "_");
  return `def_${safeGroup}_${safeName}_${version}`;
}

/**
 * Detecta duplicatas intra-grupo.
 * Aborta com exit(1) se encontrar duplicata intra-grupo (sobreposição silenciosa).
 *
 * Nota: mesmo name@version em grupos diferentes é válido — as chaves qualificadas
 * ("group/name@version") são distintas por design e nunca colidem no Map.
 */
export function detectDuplicates(groups: Map<string, GroupEntry>): boolean {
  let hasErrors = false;

  for (const [group, entry] of groups) {
    const seen = new Map<string, string>();
    for (const comp of entry.components) {
      const existing = seen.get(comp.loaderKey);
      if (existing) {
        console.error(
          `❌ DUPLICATA intra-grupo "${group}": chave "${comp.loaderKey}" ` +
            `aparece em:\n   1) ${existing}\n   2) ${comp.definitionImport}`,
        );
        hasErrors = true;
      }
      seen.set(comp.loaderKey, comp.definitionImport);
    }
  }

  return hasErrors;
}
