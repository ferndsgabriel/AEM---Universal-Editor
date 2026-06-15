/**
 * DefaultLayout — estrutura padrão de página do portal.
 *
 * Responsável pelo HTML estrutural de uma página: wrapper com atributos do
 * editor visual e `<main>` com `data-layout` e `data-segment`.
 *
 * Para criar um layout diferente, crie uma nova pasta em `src/frontend/layouts/`
 * com o mesmo contrato (LayoutProps) e registre em `src/frontend/layouts/index.ts`.
 */

import { getEditorProps } from "@/server/cms";
import type { LayoutProps } from "../types";

export function DefaultLayout({ page, children }: LayoutProps) {
  const segment = page.segment ?? "classic";

  return (
    <div
      {...getEditorProps({
        resource: page.editorContentPath,
        type: "component",
        model: "page-meta",
        label: "Propriedades da Página",
      })}
    >
      <main
        className={`brad-theme-${segment}`}
        style={{ position: "relative" }}
        {...getEditorProps({
          resource: page.editorContainerPath,
          type: "container",
          label: "Seções da Página",
          filter: "page-sections",
        })}
        data-layout={page.pageLayout ?? "default"}
        data-segment={segment}
      >
        {children}
        {(!children || (Array.isArray(children) && children.filter(Boolean).length === 0)) && (
          <div style={{ padding: "2rem", textAlign: "center", color: "#666", background: "#f5f5f5", margin: "1rem" }}>
            <h1 style={{ margin: 0 }}>{page.title || "Página sem título"}</h1>
            <p style={{ marginTop: "0.5rem" }}>Esta página ainda não tem componentes. Adicione seções no AEM Editor.</p>
          </div>
        )}
      </main>
    </div>
  );
}
