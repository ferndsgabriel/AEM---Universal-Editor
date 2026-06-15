/**
 * Editor Plugin Factory
 *
 * Seleciona o plugin de editor ativo com base na variável de ambiente CMS_PROVIDER.
 * As rotas da API e o page.tsx usam isso em vez de importar diretamente de
 * @/server/aem/component-definitions.
 *
 * Adicionando um novo editor:
 *   1. Crie `src/server/editor/<name>-editor.ts` implementando EditorPlugin
 *   2. Adicione um case no switch abaixo
 *   3. As 4 rotas da API + page.tsx usarão automaticamente o novo editor
 *
 * Desativando o editor:
 *   Defina CMS_PROVIDER para qualquer valor diferente de "aem" — o noop plugin
 *   retorna respostas vazias e isEnabled() === false.
 */

import type { EditorPlugin } from "./types";
import { aemEditorPlugin } from "./providers/aem/editor";
import { noopEditorPlugin } from "./noop-editor";

export type { EditorPlugin } from "./types";

function getEditorPlugin(): EditorPlugin {
  const provider = process.env.CMS_PROVIDER ?? "aem";
  switch (provider) {
    case "aem":
      return aemEditorPlugin;
    default:
      return noopEditorPlugin;
  }
}

export const editorPlugin = getEditorPlugin();
