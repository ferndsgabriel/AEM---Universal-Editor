/**
 * Funções utilitárias para manipulação de chaves qualificadas do registry.
 *
 * Chave qualificada: "group/name@version"
 */

import type { QualifiedComponentKey } from "@/common/types/registry-keys";

/**
 * Decompõe uma chave qualificada em seus componentes.
 *
 * Suporta grupos com "/" (ex: "html/_shared/hero@v1"):
 *   - group = "html/_shared"
 *   - name = "hero"
 *   - version = "v1"
 */
export function parseQualifiedKey(key: QualifiedComponentKey): {
  group: string;
  name: string;
  version: string;
} {
  const atIndex = key.lastIndexOf("@");
  if (atIndex === -1) {
    throw new Error(`[registry-keys] Chave inválida (sem @): "${key}"`);
  }

  const nameAndGroup = key.slice(0, atIndex);
  const version = key.slice(atIndex + 1);
  const lastSlash = nameAndGroup.lastIndexOf("/");

  if (lastSlash === -1) {
    throw new Error(`[registry-keys] Chave inválida (sem grupo): "${key}"`);
  }

  return {
    group: nameAndGroup.slice(0, lastSlash),
    name: nameAndGroup.slice(lastSlash + 1),
    version,
  };
}

const QUALIFIED_KEY_REGEX = /^[a-z0-9/_-]+\/[a-z0-9-]+@v\d+$/;

/** Verifica se uma string tem o formato de QualifiedComponentKey */
export function isValidQualifiedKey(
  value: string,
): value is QualifiedComponentKey {
  return QUALIFIED_KEY_REGEX.test(value);
}
