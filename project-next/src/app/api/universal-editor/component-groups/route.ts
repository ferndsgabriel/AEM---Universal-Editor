/**
 * Universal Editor — Component Groups Endpoint
 * GET /api/universal-editor/component-groups
 *
 * Retorna a lista de grupos de componentes disponíveis,
 * gerada dinamicamente a partir do auto-registry.
 */

import { NextResponse } from "next/server";
import { editorPlugin } from "@/server/editor";

const isProduction = process.env.NEXT_PUBLIC_AEM_ENV === "production";

export async function GET(): Promise<NextResponse> {
  if (isProduction) {
    return new NextResponse(null, { status: 404 });
  }

  const groups = editorPlugin.getComponentGroups();

  return NextResponse.json(groups, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
