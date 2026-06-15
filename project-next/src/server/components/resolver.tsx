/**
 * Component Resolver
 *
 * Responsável por resolver e renderizar componentes React dinamicamente
 * com base em chaves qualificadas (group/name@version) usando o
 * componentRegistry.
 *
 * Este módulo é usado por page.tsx para renderizar seções dinâmicas e
 * também pode ser utilizado por outros componentes que precisem de
 * resolução dinâmica.
 *
 * Fluxo de resolução:
 *   1. Constrói a chave qualificada "group/name@version"
 *   2. Busca no componentRegistry (lookup O(1))
 *   3. Carrega componente + mapper em paralelo
 *   4. Renderiza com ErrorBoundary + Suspense
 *
 * Validações adicionais (apenas em desenvolvimento):
 *   - Verifica se o Design System está habilitado e na versão correta, se o componente exigir.
 *
 * @see componentRegistry para detalhes sobre a estrutura de registro e definição de componentes.
 * @see ComponentErrorBoundary para tratamento de erros na renderização dos componentes.
 * @see docs/COMPONENT_RESOLVER.md para documentação completa e exemplos de uso.
 */

import React, { Suspense } from "react";
import { componentRegistry } from "@/common/generated/registry";
import type { AnyData } from "@/common/types/registry";
import type { QualifiedComponentKey } from "@/common/types/registry-keys";
import { ComponentErrorBoundary } from "@/frontend/utils/ComponentErrorBoundary";

/**
 * Compara duas versões semver simples (major.minor.patch).
 * Retorna true se `actual` >= `required`.
 */
function isSemverSatisfied(actual: string, required: string): boolean {
  const parse = (v: string) => v.split(".").map((n) => parseInt(n, 10) || 0);
  const [aMaj, aMin, aPat] = parse(actual);
  const [rMaj, rMin, rPat] = parse(required);
  if (aMaj !== rMaj) return aMaj > rMaj;
  if (aMin !== rMin) return aMin > rMin;
  return aPat >= rPat;
}

/** Input para resolveComponent — struct ao invés de parâmetros posicionais. */
export interface ResolveComponentInput {
  group: string;
  name: string;
  version?: string;
  data: AnyData;
  context?: {
    dsVersion?: string;
    useDesignSystem?: boolean;
    dsMode?: "none" | "tokens-only" | "full";
  };
}

/**
 * Resolve e renderiza um componente diretamente do registry plano.
 *
 * Fluxo:
 *   1. Constrói a chave qualificada "group/name@version"
 *   2. Busca no componentRegistry (lookup O(1))
 *   3. Carrega component + mapper em paralelo
 *   4. Renderiza com ErrorBoundary + Suspense
 */
export async function resolveComponent(
  input: ResolveComponentInput,
): Promise<React.ReactElement | null> {
  const { group, name, version, data, context } = input;
  const ver = version ?? "v1";
  const qualifiedKey = `${group}/${name}@${ver}` as QualifiedComponentKey;
  const entry = componentRegistry.get(qualifiedKey);

  if (!entry) {
    console.warn(`[component-resolver] Component not found: ${qualifiedKey}`);

    if (process.env.NODE_ENV !== "production") {
      return (
        <div
          style={{
            border: "2px dashed #e74c3c",
            borderRadius: "8px",
            padding: "16px",
            margin: "8px 0",
            background: "#fdf2f2",
            color: "#c0392b",
            fontFamily: "monospace",
            fontSize: "13px",
          }}
        >
          <strong>Componente não encontrado</strong>
          <br />
          Chave: <code>{qualifiedKey}</code>
        </div>
      );
    }

    return null;
  }

  // ── DS version guard (dev only) ─────────────────────────────────────────
  if (process.env.NODE_ENV !== "production" && entry.definition?.minDsVersion) {
    const requiredDsVersion = entry.definition.minDsVersion;
    // Derive effective mode (backward compat with useDesignSystem boolean)
    const effectiveDsMode =
      context?.dsMode ?? (context?.useDesignSystem ? "full" : "none");
    if (effectiveDsMode === "none") {
      console.warn(
        `[DS] Componente "${name}" requer Design System v${requiredDsVersion} (CSS + JS), ` +
          `mas o DS está desabilitado nesta página (dsMode: "none"). ` +
          `Defina "Design System" como "Completo (CSS + JS)" nas propriedades da página no AEM.`,
      );
    } else if (effectiveDsMode === "tokens-only") {
      console.warn(
        `[DS] Componente "${name}" requer Design System v${requiredDsVersion} (CSS + JS), ` +
          `mas a página está configurada como "Somente Tokens (CSS)" (dsMode: "tokens-only"). ` +
          `Altere para "Completo (CSS + JS)" nas propriedades da página no AEM.`,
      );
    } else if (
      context?.dsVersion &&
      !isSemverSatisfied(context.dsVersion, requiredDsVersion)
    ) {
      console.warn(
        `[DS] Componente "${name}" requer DS v${requiredDsVersion}+, ` +
          `mas a página está carregando v${context.dsVersion}. ` +
          `Atualize o campo "Versão do DS" no AEM para v${requiredDsVersion} ou superior.`,
      );
    }
  }

  try {
    // Carrega componente e mapper em paralelo quando ambos existem
    const [mod, mapperMod] = await Promise.all([
      entry.load(),
      entry.loadMapper ? entry.loadMapper() : Promise.resolve(null),
    ]);

    const Component = mod.default as React.ComponentType<AnyData>;

    // Aplica o mapper se existir, senão usa os dados diretamente
    const mappedData: AnyData = mapperMod ? mapperMod.default(data) : data;

    return (
      <Suspense fallback={null}>
        <ComponentErrorBoundary componentName={qualifiedKey}>
          <Component {...mappedData} />
        </ComponentErrorBoundary>
      </Suspense>
    );
  } catch (err) {
    console.warn(
      `[component-resolver] Failed to load component "${qualifiedKey}":`,
      err,
    );
    return null;
  }
}

/**
 * Dado um tipo e versão de componente, encontra o grupo correto entre os
 * grupos da página. Substitui o antigo `findComponentGroup` com a mesma
 * lógica determinística: busca no componentRegistry (O(1)) ao invés de
 * iterar sobre grupos.
 *
 * @returns O nome do grupo ou undefined se o componente não existir em nenhum grupo da página
 */
export function resolveGroupForSection(
  type: string,
  version: string | undefined,
  pageGroups: string[],
): string | undefined {
  const ver = version ?? "v1";
  for (const group of pageGroups) {
    const key = `${group}/${type}@${ver}` as QualifiedComponentKey;
    if (componentRegistry.has(key)) {
      return group;
    }
  }
  return undefined;
}
