/**
 * Branded types para chaves do registry de componentes.
 *
 * Chave qualificada: "group/name@version"
 * Garante unicidade global e evita confusão com strings genéricas
 * em tempo de compilação.
 */

/**
 * Chave qualificada de componente: "group/name@version"
 *
 * Branded type que impede confusão com strings genéricas em tempo de compilação.
 * Só pode ser criada via makeQualifiedKey() — NUNCA por cast direto no código de runtime.
 *
 * Exemplos:
 *   "experience/hero-banner@v1"
 *   "trabalheconosco/hero-banner@v1"
 *   "html/_shared/hero@v2"
 */
export type QualifiedComponentKey = string & {
  readonly __brand: "QualifiedComponentKey";
};
