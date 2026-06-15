/**
 * Universal Editor — Filter Definition Endpoint
 * GET /api/universal-editor/filter-definition
 *
 * Retorna os filtros de componentes (quais componentes podem ser adicionados
 * em cada container), gerados dinamicamente a partir do auto-registry.
 */

import { NextResponse } from "next/server";
import { editorPlugin } from "@/server/editor";

const isProduction = process.env.NEXT_PUBLIC_AEM_ENV === "production";

export async function GET(): Promise<NextResponse> {
  if (isProduction) {
    return new NextResponse(null, { status: 404 });
  }

  const definitions = editorPlugin.getFilterDefinitions();

  return NextResponse.json(definitions, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
