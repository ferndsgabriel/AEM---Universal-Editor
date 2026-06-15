/**
 * AEM Universal Editor Plugin
 *
 * Embrulha o módulo existente de definições de componentes AEM atrás da
 * interface EditorPlugin. Toda a lógica específica do UE permanece em
 * @/server/aem/component-definitions — este arquivo é um adapter.
 */

import type { EditorPlugin } from "../../types";
import {
  buildUEComponentDefinitions,
  buildUESubItemComponentDefinitions,
  buildUEFullComponentDefinitions,
  buildUEModelDefinitions,
  buildUEFilterDefinitions,
  buildUEFilterForGroups,
  buildUEComponentGroups,
} from "./definitions";

export const aemEditorPlugin: EditorPlugin = {
  isEnabled: () => true,

  getComponentDefinitions: (allowedGroups) =>
    buildUEComponentDefinitions(allowedGroups),

  getSubItemComponentDefinitions: () => buildUESubItemComponentDefinitions(),

  getFullComponentDefinitions: (allowedGroups) =>
    buildUEFullComponentDefinitions(allowedGroups),

  getModelDefinitions: () => buildUEModelDefinitions(),

  getFilterDefinitions: () => buildUEFilterDefinitions(),

  getFilterForGroups: (groups) => buildUEFilterForGroups(groups),

  getComponentGroups: () => buildUEComponentGroups(),
};
