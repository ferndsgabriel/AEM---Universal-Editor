"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Componente client-side que escuta eventos do Universal Editor
 * e atualiza a página quando o conteúdo é alterado.
 *
 * Ativo apenas em ambientes não-produção (local/dev).
 *
 * Usa debounce + flag isRefreshing para evitar loop:
 *   router.refresh() → UE detecta mudança no DOM → dispara aue:content-update
 *   → router.refresh() → loop.
 */
export function UniversalEditorRefresh() {
  const router = useRouter();
  const routerRef = useRef(router);
  const isRefreshing = useRef(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const aemEnv = process.env.NEXT_PUBLIC_AEM_ENV ?? "local";
  const isEnabled = aemEnv !== "prod";

  // Mantém a ref atualizada sem re-executar o efeito principal
  useEffect(() => {
    routerRef.current = router;
  });

  useEffect(() => {
    if (!isEnabled) return;

    // Delay curto para ações estruturais (adicionar, mover, atualizar componente)
    const DELAY_ACTION = 3500;
    // Delay longo para patches de texto — evita refresh a cada tecla digitada
    // no inline editing. O refresh só acontece após o autor parar de digitar.
    const DELAY_PATCH = 3500;

    const scheduleRefresh = (delay: number) => {
      if (isRefreshing.current) return;
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => {
        isRefreshing.current = true;
        routerRef.current.refresh();
        setTimeout(() => {
          isRefreshing.current = false;
        }, 1000);
        refreshTimer.current = null;
      }, delay);
    };

    const handlePatch = () => scheduleRefresh(DELAY_PATCH);
    const handleAction = () => scheduleRefresh(DELAY_ACTION);

    const handleReload = () => {
      if (reloadTimer.current) clearTimeout(reloadTimer.current);
      reloadTimer.current = setTimeout(() => {
        window.location.reload();
        reloadTimer.current = null;
      }, DELAY_ACTION);
    };

    // content-patch: disparado a cada keystroke no inline editing
    window.addEventListener("aue:content-patch", handlePatch);

    // Demais eventos estruturais: add, move, update
    const actionEvents = [
      "aue:content-add",
      "aue:content-move",
      "aue:content-update",
    ];
    actionEvents.forEach((e) => window.addEventListener(e, handleAction));

    // Eventos que requerem reload completo
    const reloadEvents = ["aue:content-remove"];
    reloadEvents.forEach((e) => window.addEventListener(e, handleReload));

    return () => {
      window.removeEventListener("aue:content-patch", handlePatch);
      actionEvents.forEach((e) => window.removeEventListener(e, handleAction));
      reloadEvents.forEach((e) => window.removeEventListener(e, handleReload));
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      if (reloadTimer.current) clearTimeout(reloadTimer.current);
    };
  }, [isEnabled]);

  return null;
}
