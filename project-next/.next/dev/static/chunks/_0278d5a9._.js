(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/frontend/utils/UniversalEditorRefresh.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "UniversalEditorRefresh",
    ()=>UniversalEditorRefresh
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
function UniversalEditorRefresh() {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const routerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(router);
    const isRefreshing = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(false);
    const refreshTimer = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const reloadTimer = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const aemEnv = ("TURBOPACK compile-time value", "local") ?? "local";
    const isEnabled = aemEnv !== "prod";
    // Mantém a ref atualizada sem re-executar o efeito principal
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "UniversalEditorRefresh.useEffect": ()=>{
            routerRef.current = router;
        }
    }["UniversalEditorRefresh.useEffect"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "UniversalEditorRefresh.useEffect": ()=>{
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            // Delay curto para ações estruturais (adicionar, mover, atualizar componente)
            const DELAY_ACTION = 3500;
            // Delay longo para patches de texto — evita refresh a cada tecla digitada
            // no inline editing. O refresh só acontece após o autor parar de digitar.
            const DELAY_PATCH = 3500;
            const scheduleRefresh = {
                "UniversalEditorRefresh.useEffect.scheduleRefresh": (delay)=>{
                    if (isRefreshing.current) return;
                    if (refreshTimer.current) clearTimeout(refreshTimer.current);
                    refreshTimer.current = setTimeout({
                        "UniversalEditorRefresh.useEffect.scheduleRefresh": ()=>{
                            isRefreshing.current = true;
                            routerRef.current.refresh();
                            setTimeout({
                                "UniversalEditorRefresh.useEffect.scheduleRefresh": ()=>{
                                    isRefreshing.current = false;
                                }
                            }["UniversalEditorRefresh.useEffect.scheduleRefresh"], 1000);
                            refreshTimer.current = null;
                        }
                    }["UniversalEditorRefresh.useEffect.scheduleRefresh"], delay);
                }
            }["UniversalEditorRefresh.useEffect.scheduleRefresh"];
            const handlePatch = {
                "UniversalEditorRefresh.useEffect.handlePatch": ()=>scheduleRefresh(DELAY_PATCH)
            }["UniversalEditorRefresh.useEffect.handlePatch"];
            const handleAction = {
                "UniversalEditorRefresh.useEffect.handleAction": ()=>scheduleRefresh(DELAY_ACTION)
            }["UniversalEditorRefresh.useEffect.handleAction"];
            const handleReload = {
                "UniversalEditorRefresh.useEffect.handleReload": ()=>{
                    if (reloadTimer.current) clearTimeout(reloadTimer.current);
                    reloadTimer.current = setTimeout({
                        "UniversalEditorRefresh.useEffect.handleReload": ()=>{
                            window.location.reload();
                            reloadTimer.current = null;
                        }
                    }["UniversalEditorRefresh.useEffect.handleReload"], DELAY_ACTION);
                }
            }["UniversalEditorRefresh.useEffect.handleReload"];
            // content-patch: disparado a cada keystroke no inline editing
            window.addEventListener("aue:content-patch", handlePatch);
            // Demais eventos estruturais: add, move, update
            const actionEvents = [
                "aue:content-add",
                "aue:content-move",
                "aue:content-update"
            ];
            actionEvents.forEach({
                "UniversalEditorRefresh.useEffect": (e)=>window.addEventListener(e, handleAction)
            }["UniversalEditorRefresh.useEffect"]);
            // Eventos que requerem reload completo
            const reloadEvents = [
                "aue:content-remove"
            ];
            reloadEvents.forEach({
                "UniversalEditorRefresh.useEffect": (e)=>window.addEventListener(e, handleReload)
            }["UniversalEditorRefresh.useEffect"]);
            return ({
                "UniversalEditorRefresh.useEffect": ()=>{
                    window.removeEventListener("aue:content-patch", handlePatch);
                    actionEvents.forEach({
                        "UniversalEditorRefresh.useEffect": (e)=>window.removeEventListener(e, handleAction)
                    }["UniversalEditorRefresh.useEffect"]);
                    reloadEvents.forEach({
                        "UniversalEditorRefresh.useEffect": (e)=>window.removeEventListener(e, handleReload)
                    }["UniversalEditorRefresh.useEffect"]);
                    if (refreshTimer.current) clearTimeout(refreshTimer.current);
                    if (reloadTimer.current) clearTimeout(reloadTimer.current);
                }
            })["UniversalEditorRefresh.useEffect"];
        }
    }["UniversalEditorRefresh.useEffect"], [
        isEnabled
    ]);
    return null;
}
_s(UniversalEditorRefresh, "WNymcxZnDYf040cbr5t8ddTpypM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = UniversalEditorRefresh;
var _c;
__turbopack_context__.k.register(_c, "UniversalEditorRefresh");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/node_modules/next/navigation.js [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/client/components/navigation.js [app-client] (ecmascript)");
}),
]);

//# sourceMappingURL=_0278d5a9._.js.map