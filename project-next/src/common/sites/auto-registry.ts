/**
 * Auto-Registry de Componentes
 *
 * Fachada sobre os registries gerados automaticamente por:
 *   scripts/generate-component-registries.ts
 *
 * Os registries ficam em src/common/generated/registry/ e são recriados
 * a cada build (prebuild / predev) sem usar require.context, garantindo
 * compatibilidade com Turbopack (Next.js 16+).
 *
 * Nunca edite os arquivos em generated/registry/ manualmente.
 * Para adicionar um componente: crie o definition.ts e rode o script.
 */

import type { ComponentDefinition } from "@/common/types/aem";
import { componentRegistry } from "@/common/generated/registry";

/**
 * Retorna todas as definições registradas (usado pelo endpoint do Universal Editor).
 */
export function getAllComponents(): ComponentDefinition[] {
  return [...componentRegistry.values()].map((entry) => entry.definition);
}

/**
 * Retorna o Set de nomes de componentes marcados como singleton.
 * Construído uma vez a partir do registry — sem lista hardcoded.
 */
export function getSingletonTypes(): Set<string> {
  const singletons = new Set<string>();
  for (const entry of componentRegistry.values()) {
    if (entry.definition.singleton) {
      singletons.add(entry.definition.name);
    }
  }
  return singletons;
}
