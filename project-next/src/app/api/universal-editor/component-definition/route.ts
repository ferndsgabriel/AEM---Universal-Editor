/**
 * Universal Editor — Component Definition Endpoint
 * GET /api/universal-editor/component-definition
 *
 * Retorna a lista de componentes disponíveis para o Universal Editor,
 * usada para o "picker" de sections no editor visual.
 *
 * O formato é compatível com o component-definition.json estático,
 * mas gerado dinamicamente a partir do auto-registry.
 */

import { NextResponse } from "next/server";
import { editorPlugin } from "@/server/editor";

const isProduction = process.env.NEXT_PUBLIC_AEM_ENV === "production";

export async function GET(): Promise<NextResponse> {
  if (isProduction) {
    return new NextResponse(null, { status: 404 });
  }

  const definitions = editorPlugin.getComponentDefinitions();
  const subItemDefs = editorPlugin.getSubItemComponentDefinitions();

  // Merge sub-item groups into the main definition
  const merged = {
    ...(definitions as { groups: unknown[] }),
    groups: [
      ...((definitions as { groups: unknown[] }).groups ?? []),
      ...((subItemDefs as { groups: unknown[] }).groups ?? []),
    ],
  };

  return NextResponse.json(merged, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
