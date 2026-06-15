/**
 * Registry de layouts de página.
 *
 * Cada chave corresponde ao valor de `NormalizedPage.pageLayout` vindo do CMS.
 * O layout "default" é usado como fallback quando o CMS não especifica um layout
 * ou especifica um que não está registrado aqui.
 *
 * ─── Como adicionar um novo layout ────────────────────────────────────────────
 * 1. Crie a pasta `src/frontend/layouts/<nome>/`
 * 2. Implemente o componente com a interface `LayoutProps` (ver types.ts)
 * 3. Registre aqui:
 *      import { MeuLayout } from "./<nome>/MeuLayout";
 *      export const layouts: Record<string, LayoutComponent> = {
 *        ...
 *        "<nome>": MeuLayout,
 *      };
 * ──────────────────────────────────────────────────────────────────────────────
 */

import { DefaultLayout } from "./default/DefaultLayout";
import type { LayoutComponent } from "./types";

export const layouts: Record<string, LayoutComponent> = {
  default: DefaultLayout,
};

export type { LayoutProps, LayoutComponent } from "./types";
