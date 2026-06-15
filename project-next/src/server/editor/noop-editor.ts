/**
 * No-op Editor Plugin
 *
 * Usado quando o provedor CMS ativo não possui um editor visual,
 * ou quando a funcionalidade do editor está explicitamente desativada.
 *
 * Retorna valores padrão seguros (arrays/objetos vazios) para todos os métodos.
 */

import type { EditorPlugin } from "./types";

export const noopEditorPlugin: EditorPlugin = {
  isEnabled: () => false,

  getComponentDefinitions: () => ({ groups: [] }),

  getSubItemComponentDefinitions: () => ({ groups: [] }),

  getFullComponentDefinitions: () => ({ groups: [] }),

  getModelDefinitions: () => [],

  getFilterDefinitions: () => [],

  getFilterForGroups: () => [],

  getComponentGroups: () => [],
};
