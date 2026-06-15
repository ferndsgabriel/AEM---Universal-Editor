/**
 * Universal Editor — Model Definition Endpoint
 * GET /api/universal-editor/model-definition
 *
 * Retorna as definições de modelos (campos/propriedades) de cada componente,
 * geradas dinamicamente a partir do auto-registry.
 */

import { NextResponse } from "next/server";
import { editorPlugin } from "@/server/editor";

const isProduction = process.env.NEXT_PUBLIC_AEM_ENV === "production";

export async function GET(): Promise<NextResponse> {
  if (isProduction) {
    return new NextResponse(null, { status: 404 });
  }

  const definitions = editorPlugin.getModelDefinitions();

  return NextResponse.json(definitions, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
