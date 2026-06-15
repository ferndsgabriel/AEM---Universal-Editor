#!/usr/bin/env tsx
/**
 * generate-component-registries.ts
 *
 * Percorre `src/frontend/components`, encontra todos os `definition.ts`,
 * extrai { name, version, group } e gera arquivos de registry estáticos
 * compatíveis com Webpack e Turbopack.
 *
 * Saída: src/common/generated/registry/
 *   ├── <group-kebab>.ts   — registry por grupo (loaders + import da definition)
 *   ├── index.ts           — registry central
 *   └── .gitignore         — ignora arquivos gerados
 *
 * Uso:   tsx scripts/generate-component-registries.ts
 * Auto:  configurado em "prebuild" e "predev" no package.json
 */

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
} from "fs";
import { join, relative, dirname, basename } from "path";
import { fileURLToPath } from "url";
import {
  normalizeGroupToModelSegment,
  validateModelId,
} from "./registry-utils";

// ─── Paths ────────────────────────────────────────────────────────────────────

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ROOT = join(__dirname, "..");
const COMPONENTS_DIR = join(ROOT, "src", "frontend", "components");
const OUTPUT_DIR = join(ROOT, "src", "common", "generated", "registry");
const SRC_DIR = join(ROOT, "src");

// ─── Types ────────────────────────────────────────────────────────────────────

interface DefinitionMeta {
  /** Chave do loader: "name@version" */
  loaderKey: string;
  /** Caminho de import da definition: "@/frontend/components/.../definition" */
  definitionImport: string;
  /** Caminho de import do componente: "@/frontend/components/.../Hero/Hero" */
  componentImport: string;
  /** Nome do identificador da definition para o arquivo gerado (evitar colisões) */
  varName: string;
  /**
   * Caminho de import do mapper, se existir `mapper.ts` no mesmo diretório.
   * Ex: "@/frontend/components/.../Hero/v1/mapper"
   * Ausente quando não há mapper.ts.
   */
  mapperImport?: string;
}

interface GroupEntry {
  /** Identificador camelCase para nomear a export: "htmlSharedRegistry" */
  identifier: string;
  /** Nome do arquivo gerado sem extensão: "html-shared" */
  filename: string;
  components: DefinitionMeta[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Extrai o valor de uma propriedade string do bloco `ComponentDefinition`
 * de um arquivo TS via regex.
 *
 * Primeiro localiza o trecho após `: ComponentDefinition` para ignorar
 * constantes auxiliares (ex: `featureFields`, `questionFields`) que
 * podem conter propriedades `name:` irrelevantes antes da definição.
 */
function extractStringProp(content: string, prop: string): string | null {
  // Recorta o conteúdo a partir da declaração do ComponentDefinition
  // para evitar capturar `name:` de constantes auxiliares anteriores.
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

/**
 * Converte um group em identificador camelCase para a export const.
 *   "_shared"       → "shared"         → export: sharedRegistry
 *   "html/_shared"  → "htmlShared"     → export: htmlSharedRegistry
 *   "html/corporate"→ "htmlCorporate"  → export: htmlCorporateRegistry
 */
function groupToIdentifier(group: string): string {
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
 *   "_shared"        → "shared"
 *   "html/_shared"   → "html-shared"
 *   "html/corporate" → "html-corporate"
 */
function groupToFilename(group: string): string {
  return group.split(/[/_]/).filter(Boolean).join("-").toLowerCase();
}

/**
 * Gera um nome de variável único para a definição importada,
 * evitando colisões entre componentes com mesmo nome em grupos diferentes.
 *   ("hero", "v1", "html/_shared") → "def_html_shared_hero_v1"
 *   ("header-exclusive", "v1", "global") → "def_global_header_exclusive_v1"
 */
function makeVarName(name: string, version: string, group: string): string {
  const safeGroup = group.replace(/[/_]/g, "_").replace(/^_+/, "");
  const safeName = name.replace(/[^a-zA-Z0-9]/g, "_");
  return `def_${safeGroup}_${safeName}_${version}`;
}

// ─── Scanner ─────────────────────────────────────────────────────────────────

/** Percorre recursivamente um diretório e retorna os caminhos de definition.ts */
function findDefinitionFiles(dir: string): string[] {
  const results: string[] = [];

  if (!existsSync(dir)) return results;

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findDefinitionFiles(fullPath));
    } else if (entry.isFile() && entry.name === "definition.ts") {
      results.push(fullPath);
    }
  }

  return results;
}

/**
 * Analisa um definition.ts e retorna os metadados necessários para o registry.
 * Retorna null se o arquivo não tiver name/version/group.
 */
function parseDefinitionFile(
  filePath: string,
): (DefinitionMeta & { group: string }) | null {
  let content: string;
  try {
    content = readFileSync(filePath, "utf-8");
  } catch {
    console.warn(`⚠  Não foi possível ler: ${filePath}`);
    return null;
  }

  const name = extractStringProp(content, "name");
  const version = extractStringProp(content, "version");
  const group = extractStringProp(content, "group");

  if (!name || !version || !group) {
    console.warn(`⚠  Ignorando ${filePath}: falta name, version ou group`);
    return null;
  }

  // Deriv caminhos de import relativos a src/ para usar o alias @/
  const componentDir = dirname(filePath);
  const dirName = basename(componentDir);

  // Suporte a versioned subdirs: "Hero/v1/definition.ts" → componentName = "Hero"
  // Se a pasta direta é um version dir (v1, v2, v10, …), sobe um nível para pegar o nome.
  const isVersionDir = /^v\d+$/.test(dirName);
  const componentName = isVersionDir
    ? basename(dirname(componentDir))
    : dirName;

  const relDefinition = relative(SRC_DIR, filePath)
    .replace(/\\/g, "/")
    .replace(/\.ts$/, "");
  const relComponent = relative(
    SRC_DIR,
    join(componentDir, componentName),
  ).replace(/\\/g, "/");

  // Detecta mapper.ts opcional no mesmo diretório do componente
  const mapperPath = join(componentDir, "mapper.ts");
  const mapperImport = existsSync(mapperPath)
    ? `@/${relative(SRC_DIR, mapperPath).replace(/\\/g, "/").replace(/\.ts$/, "")}`
    : undefined;

  return {
    group,
    loaderKey: `${name}@${version}`,
    definitionImport: `@/${relDefinition}`,
    componentImport: `@/${relComponent}`,
    varName: makeVarName(name, version, group),
    mapperImport,
  };
}

// ─── Generator ───────────────────────────────────────────────────────────────

const GENERATED_HEADER = `\
// ============================================================
// AUTO-GENERATED — não edite manualmente.
// Execute: npm run generate:registries
// ============================================================
`;

function generateGroupFile(group: string, entry: GroupEntry): string {
  const { identifier, components } = entry;
  const exportName = `${identifier}Entries`;

  const imports = components
    .map((c) => `import ${c.varName} from "${c.definitionImport}";`)
    .join("\n");

  const entries = components
    .map((c) => {
      const qualifiedKey = `${group}/${c.loaderKey}`;
      const lines: string[] = [
        `  [`,
        `    "${qualifiedKey}",`,
        `    {`,
        `      definition: ${c.varName},`,
        `      load: () => import("${c.componentImport}"),`,
      ];
      if (c.mapperImport) {
        lines.push(`      loadMapper: () => import("${c.mapperImport}"),`);
      }
      lines.push(`    },`);
      lines.push(`  ],`);
      return lines.join("\n");
    })
    .join("\n");

  return (
    GENERATED_HEADER +
    `\nimport type { RegistryEntry } from "@/common/types/registry";\n` +
    `import type { QualifiedComponentKey } from "@/common/types/registry-keys";\n` +
    (imports ? `\n${imports}\n` : "") +
    `\n/** Entradas do grupo "${group}" como tuplas [QualifiedComponentKey, RegistryEntry] */\n` +
    `export const ${exportName}: [QualifiedComponentKey, RegistryEntry][] = [\n${entries}\n] as [QualifiedComponentKey, RegistryEntry][];\n`
  );
}

function generateIndexFile(groups: Map<string, GroupEntry>): string {
  const groupImports = [...groups.entries()]
    .map(([, entry]) => {
      const exportName = `${entry.identifier}Entries`;
      return `import { ${exportName} } from "./${entry.filename}";`;
    })
    .join("\n");

  const allEntries = [...groups.entries()]
    .map(([, entry]) => `  ...${entry.identifier}Entries,`)
    .join("\n");

  const groupIndexEntries = [...groups.entries()]
    .map(([group, entry]) => {
      return `  ["${group}", new Set(${entry.identifier}Entries.map(([k]) => k))],`;
    })
    .join("\n");

  return (
    GENERATED_HEADER +
    `\nimport type {\n  FlatComponentRegistry,\n  GroupIndex,\n  RegistryEntry,\n} from "@/common/types/registry";\n` +
    `import type { QualifiedComponentKey } from "@/common/types/registry-keys";\n` +
    `\n${groupImports}\n` +
    `\n/** Registry plano: "group/name@version" → RegistryEntry */\n` +
    `export const componentRegistry: FlatComponentRegistry = new Map<\n  QualifiedComponentKey,\n  RegistryEntry\n>([\n${allEntries}\n]);\n` +
    `\n/** Índice reverso: grupo → Set de chaves qualificadas */\n` +
    `export const groupIndex: GroupIndex = new Map<\n  string,\n  Set<QualifiedComponentKey>\n>([\n${groupIndexEntries}\n]);\n`
  );
}

function generateGitignore(): string {
  return (
    "# Arquivos gerados automaticamente - não commitar\n" +
    "*.ts\n" +
    "!.gitignore\n"
  );
}

async function formatGeneratedTs(content: string): Promise<string> {
  const { format } = await import("prettier");
  return format(content, {
    parser: "typescript",
  });
}

// ─── Validation ──────────────────────────────────────────────────────────────

/**
 * Detecta duplicatas intra-grupo.
 * Aborta com exit(1) se encontrar duplicata intra-grupo (sobreposição silenciosa).
 *
 * Nota: mesmo name@version em grupos diferentes é válido — as chaves qualificadas
 * ("group/name@version") são distintas por design e nunca colidem no Map.
 */
function detectDuplicates(groups: Map<string, GroupEntry>): boolean {
  let hasErrors = false;

  // Duplicatas INTRA-grupo (mesmo name@version dentro do mesmo grupo)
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

/**
 * Valida se a chave gerada (via regex) corresponde ao name real
 * dentro do bloco ComponentDefinition. Relê cada definition.ts
 * e compara a chave "name@version" do registry com os valores reais.
 */
function validateRegistryKeys(groups: Map<string, GroupEntry>): boolean {
  let hasErrors = false;

  for (const [group, entry] of groups) {
    for (const comp of entry.components) {
      // Reconstrói o caminho do definition.ts a partir do import path
      const relPath = comp.definitionImport.replace(/^@\//, "");
      const filePath = join(SRC_DIR, `${relPath}.ts`);

      if (!existsSync(filePath)) continue;

      const content = readFileSync(filePath, "utf-8");
      // Busca name/version apenas DENTRO do ComponentDefinition
      const defStart = content.search(/:\s*ComponentDefinition\s*=\s*\{/);
      if (defStart < 0) continue;

      const defContent = content.slice(defStart);
      const realName = (() => {
        const re = /\bname\s*:\s*["'`]([^"'`]+)["'`]/;
        return re.exec(defContent)?.[1] ?? null;
      })();
      const realVersion = (() => {
        const re = /\bversion\s*:\s*["'`]([^"'`]+)["'`]/;
        return re.exec(defContent)?.[1] ?? null;
      })();

      if (!realName || !realVersion) continue;

      const expectedKey = `${realName}@${realVersion}`;
      if (comp.loaderKey !== expectedKey) {
        console.error(
          `❌ MISMATCH em "${group}": chave gerada "${comp.loaderKey}" ` +
            `≠ definition real "${expectedKey}" (${comp.definitionImport})`,
        );
        hasErrors = true;
      }
    }
  }

  return hasErrors;
}

function validateExplicitModelIds(groups: Map<string, GroupEntry>): boolean {
  let hasErrors = false;
  const seenModelOwners = new Map<string, string>();
  const seenSubItemIds = new Map<string, string>();

  for (const [group, entry] of groups) {
    for (const comp of entry.components) {
      const relPath = comp.definitionImport.replace(/^@\//, "");
      const filePath = join(SRC_DIR, `${relPath}.ts`);

      if (!existsSync(filePath)) continue;

      const content = readFileSync(filePath, "utf-8");
      const defStart = content.search(/:\s*ComponentDefinition\s*=\s*\{/);
      const definitionContent =
        defStart >= 0 ? content.slice(defStart) : content;
      const modelId = extractStringProp(content, "modelId");
      const subItemIds = [
        ...definitionContent.matchAll(/\bid\s*:\s*["'`]([^"'`]+)["'`]/g),
      ].map((match) => match[1]);

      if (!modelId) {
        console.error(
          `❌ FALTANDO modelId em "${group}": ${comp.definitionImport}`,
        );
        hasErrors = true;
        continue;
      }

      const validation = validateModelId(modelId, comp.definitionImport);
      if (!validation.valid) {
        validation.errors.forEach((error) => console.error(`❌ ${error}`));
        hasErrors = true;
        continue;
      }

      const expectedGroupPart = normalizeGroupToModelSegment(group);
      if (validation.groupPart !== expectedGroupPart) {
        console.error(
          `❌ ${comp.definitionImport}: grupo do modelId "${validation.groupPart}" deve ser "${expectedGroupPart}" para o group "${group}"`,
        );
        hasErrors = true;
      }

      const expectedNamePart = extractStringProp(content, "name");
      if (expectedNamePart && validation.namePart !== expectedNamePart) {
        console.error(
          `❌ ${comp.definitionImport}: nome do modelId "${validation.namePart}" deve ser "${expectedNamePart}"`,
        );
        hasErrors = true;
      }

      const ownerKey = `${group}/${expectedNamePart ?? validation.namePart}`;
      const existingOwner = seenModelOwners.get(modelId);
      if (existingOwner && existingOwner !== ownerKey) {
        console.error(
          `❌ modelId DUPLICADO "${modelId}":\n   1) ${existingOwner}\n   2) ${ownerKey}`,
        );
        hasErrors = true;
      }
      seenModelOwners.set(modelId, ownerKey);

      for (const subItemId of subItemIds) {
        if (subItemId === modelId) continue;

        const subValidation = validateModelId(
          subItemId,
          `${comp.definitionImport} (subItem)`,
        );

        if (!subValidation.valid) {
          subValidation.errors.forEach((error) => console.error(`❌ ${error}`));
          hasErrors = true;
          continue;
        }

        if (subValidation.groupPart !== expectedGroupPart) {
          console.error(
            `❌ ${comp.definitionImport}: grupo do subItem.id "${subValidation.groupPart}" deve ser "${expectedGroupPart}" para o group "${group}"`,
          );
          hasErrors = true;
        }

        const existingSubItem = seenSubItemIds.get(subItemId);
        if (existingSubItem) {
          console.error(
            `❌ subItem.id DUPLICADO "${subItemId}":\n   1) ${existingSubItem}\n   2) ${comp.definitionImport}`,
          );
          hasErrors = true;
        }
        seenSubItemIds.set(subItemId, comp.definitionImport);
      }
    }
  }

  return hasErrors;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log("🔍  Escaneando componentes em src/frontend/components...");

  const definitionFiles = findDefinitionFiles(COMPONENTS_DIR);

  if (definitionFiles.length === 0) {
    console.warn("⚠  Nenhum definition.ts encontrado. Registry gerado vazio.");
  }

  // Agrupa por "group"
  const groups = new Map<string, GroupEntry>();

  for (const filePath of definitionFiles) {
    const meta = parseDefinitionFile(filePath);
    if (!meta) continue;

    const { group, ...componentMeta } = meta;

    if (!groups.has(group)) {
      groups.set(group, {
        identifier: groupToIdentifier(group),
        filename: groupToFilename(group),
        components: [],
      });
    }

    groups.get(group)!.components.push(componentMeta);
  }

  // Cria o diretório de saída
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // ── Validação pré-geração ───────────────────────────────────────────────
  const hasDuplicates = detectDuplicates(groups);
  const hasMismatches = validateRegistryKeys(groups);
  const hasInvalidModelIds = validateExplicitModelIds(groups);

  if (hasDuplicates) {
    console.error(
      "\n💥 Duplicatas intra-grupo detectadas. Corrija antes de gerar o registry.",
    );
    process.exit(1);
  }

  if (hasMismatches) {
    console.error(
      "\n💥 Chaves do registry não correspondem aos definition.ts reais. Verifique o log acima.",
    );
    process.exit(1);
  }

  if (hasInvalidModelIds) {
    console.error(
      "\n💥 modelIds invalidos ou duplicados detectados. Corrija antes de gerar o registry.",
    );
    process.exit(1);
  }

  // Gera um arquivo por grupo
  let totalComponents = 0;
  for (const [group, entry] of groups) {
    const content = await formatGeneratedTs(generateGroupFile(group, entry));
    const outPath = join(OUTPUT_DIR, `${entry.filename}.ts`);
    writeFileSync(outPath, content, "utf-8");
    totalComponents += entry.components.length;
  }

  // Gera o index central
  const indexContent = await formatGeneratedTs(generateIndexFile(groups));
  writeFileSync(join(OUTPUT_DIR, "index.ts"), indexContent, "utf-8");
  console.log("  ✅  index.ts  (registry central)");

  // Gera .gitignore para não commitar arquivos gerados
  writeFileSync(join(OUTPUT_DIR, ".gitignore"), generateGitignore(), "utf-8");

  console.log(
    `\n✨  Registry gerado com sucesso: ${groups.size} grupo(s), ${totalComponents} componente(s).\n`,
  );
}

// Exports para testes unitários
export {
  extractStringProp,
  groupToIdentifier,
  groupToFilename,
  makeVarName,
  parseDefinitionFile,
  detectDuplicates,
  validateRegistryKeys,
  validateExplicitModelIds,
};
export type { DefinitionMeta, GroupEntry };

// Executa main() apenas quando invocado diretamente (não quando importado em testes)
const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("generate-component-registries.ts") ||
    process.argv[1].endsWith("generate-component-registries"));

if (isDirectExecution) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
