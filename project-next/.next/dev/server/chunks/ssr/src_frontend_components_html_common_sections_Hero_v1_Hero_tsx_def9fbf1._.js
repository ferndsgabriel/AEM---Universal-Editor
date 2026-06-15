module.exports = [
"[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Hero
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * Hero Section — v1
 *
 * Seção hero com título, subtítulo e imagem de fundo.
 * Instrumentada para o Universal Editor via atributos data-aue-*.
 *
 * CF Model: /conf/portal-banco-bradesco/settings/dam/cfm/models/herosection
 * Campos: title (string), subtitle (string), image (content reference)
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/server/cms/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/props.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-rsc] (ecmascript)");
;
;
;
function Hero({ title, subtitle, image, _path }) {
    const imageUrl = image ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["buildAssetUrl"])(image) : undefined;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "hero hero--v1",
        style: {
            position: "relative",
            minHeight: "300px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundColor: imageUrl ? undefined : "#1a1a2e",
            color: "#fff",
            padding: "3rem 2rem"
        },
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
            resource: _path,
            type: "component",
            model: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["MODEL_ID"],
            label: "Hero v1"
        }),
        children: [
            imageUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.5)"
                }
            }, void 0, false, {
                fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                lineNumber: 50,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "hero__content",
                style: {
                    position: "relative",
                    zIndex: 1,
                    textAlign: "center",
                    maxWidth: "800px"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "hero__title",
                        style: {
                            fontSize: "2.5rem",
                            marginBottom: "1rem"
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                            prop: "title",
                            type: "text",
                            label: "Título"
                        }),
                        children: title || "Título do Hero"
                    }, void 0, false, {
                        fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                        lineNumber: 68,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "hero__subtitle",
                        style: {
                            fontSize: "1.25rem",
                            opacity: 0.9
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                            prop: "subtitle",
                            type: "text",
                            label: "Subtítulo"
                        }),
                        children: subtitle || "Subtítulo do Hero"
                    }, void 0, false, {
                        fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                        lineNumber: 80,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            marginTop: "1.5rem"
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                            prop: "image",
                            type: "media",
                            label: "Imagem de fundo"
                        }),
                        children: !imageUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            style: {
                                opacity: 0.6,
                                fontSize: "0.875rem"
                            },
                            children: "📷 Clique para selecionar imagem"
                        }, void 0, false, {
                            fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                            lineNumber: 102,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                        lineNumber: 93,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx",
        lineNumber: 26,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=src_frontend_components_html_common_sections_Hero_v1_Hero_tsx_def9fbf1._.js.map