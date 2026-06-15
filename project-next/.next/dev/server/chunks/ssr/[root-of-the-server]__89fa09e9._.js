module.exports = [
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/portal/src/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/portal/src/app/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/portal/src/server/aem/client.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchPage",
    ()=>fetchPage
]);
const AEM_HOST = process.env.AEM_HOST || 'http://localhost:4502';
const AEM_AUTH_USER = process.env.AEM_AUTH_USER || 'admin';
const AEM_AUTH_PASS = process.env.AEM_AUTH_PASS || 'admin';
const AEM_CONTENT_PREFIX = process.env.AEM_CONTENT_PREFIX || '/content/bradesco-clone';
async function fetchPage(path) {
    const url = `${AEM_HOST}${AEM_CONTENT_PREFIX}/${path}.json`;
    console.log(`[AEM] Fetching: ${url}`);
    try {
        const response = await fetch(url, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${AEM_AUTH_USER}:${AEM_AUTH_PASS}`).toString('base64')}`
            }
        });
        console.log(`[AEM] Response status: ${response.status}`);
        // Se página não existe no AEM, retorna estrutura vazia para UE criar
        if (response.status === 404) {
            console.log(`[AEM] Página não existe, retornando vazia: ${path}`);
            return {
                title: 'Nova Página',
                path: `${AEM_CONTENT_PREFIX}/${path}`,
                sections: []
            };
        }
        if (!response.ok) {
            console.error(`[AEM] Erro HTTP ${response.status}: ${url}`);
            // Retorna página vazia mesmo em erro (para não quebrar)
            return {
                title: 'Nova Página (Erro HTTP)',
                path: `${AEM_CONTENT_PREFIX}/${path}`,
                sections: []
            };
        }
        const raw = await response.json();
        console.log(`[AEM] JSON recebido, tem jcr:content?`, !!raw['jcr:content']);
        // Se não tem jcr:content, retorna página vazia
        if (!raw['jcr:content']) {
            return {
                title: 'Nova Página',
                path: `${AEM_CONTENT_PREFIX}/${path}`,
                sections: []
            };
        }
        // Adapta formato do JCR pro formato esperado pelo page.tsx
        return {
            title: raw['jcr:content']['jcr:title'] || 'Sem título',
            path: `${AEM_CONTENT_PREFIX}/${path}`,
            sections: Object.entries(raw['jcr:content'].root || {}).filter(([key])=>!key.startsWith('jcr:')).map(([id, data])=>({
                    id,
                    resourceType: data['sling:resourceType'],
                    data: {
                        title: data.title,
                        subtitle: data.subtitle,
                        path: `${AEM_CONTENT_PREFIX}/${path}/jcr:content/root/${id}`,
                        resource: `${AEM_CONTENT_PREFIX}/${path}/jcr:content/root/${id}`
                    }
                }))
        };
    } catch (err) {
        console.error(`[AEM] Erro de rede/fetch: ${err}`);
        // Retorna página vazia mesmo em erro de rede
        return {
            title: 'Nova Página (Erro de Conexão)',
            path: `${AEM_CONTENT_PREFIX}/${path}`,
            sections: []
        };
    }
}
}),
"[project]/portal/src/server/editor/props.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Editor Props — padrão ToStudy
 *
 * Maneira agnóstica de anotar elementos DOM para o Universal Editor.
 * Mapeia para os atributos data-aue-* do Adobe Universal Editor.
 *
 * Uso:
 *   <div {...getEditorProps({ resource: path, type: "component", model: "hero" })} />
 */ __turbopack_context__.s([
    "getEditorProps",
    ()=>getEditorProps
]);
function getEditorProps(config) {
    const provider = process.env.CMS_PROVIDER ?? "aem";
    if (provider !== "aem") return {};
    const props = {};
    if (config.resource != null) {
        props["data-aue-resource"] = `urn:aemconnection:${config.resource}`;
    }
    if (config.model) props["data-aue-model"] = config.model;
    if (config.label) props["data-aue-label"] = config.label;
    if (config.prop) props["data-aue-prop"] = config.prop;
    if (config.type) props["data-aue-type"] = config.type;
    if (config.filter) props["data-aue-filter"] = config.filter;
    return props;
}
}),
"[project]/portal/src/frontend/components/Hero/index.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Hero",
    ()=>Hero,
    "MODEL_ID",
    ()=>MODEL_ID
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * Hero Section — padrão ToStudy
 *
 * Componente 100% frontend, instrumentado para o Universal Editor
 * via getEditorProps() (atributos data-aue-*).
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/editor/props.ts [app-rsc] (ecmascript)");
;
;
const MODEL_ID = "hero";
function Hero({ title, subtitle, _path }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "hero",
        style: {
            position: "relative",
            minHeight: "300px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#1a1a2e",
            color: "#fff",
            padding: "3rem 2rem"
        },
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
            resource: _path,
            type: "component",
            model: MODEL_ID,
            label: "Hero"
        }),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            style: {
                textAlign: "center",
                maxWidth: "800px"
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                    style: {
                        fontSize: "2.5rem",
                        marginBottom: "1rem"
                    },
                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                        prop: "title",
                        type: "text",
                        label: "Título"
                    }),
                    children: title || "Título do Hero"
                }, void 0, false, {
                    fileName: "[project]/portal/src/frontend/components/Hero/index.tsx",
                    lineNumber: 41,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    style: {
                        fontSize: "1.25rem",
                        opacity: 0.9
                    },
                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                        prop: "subtitle",
                        type: "text",
                        label: "Subtítulo"
                    }),
                    children: subtitle || "Subtítulo do Hero"
                }, void 0, false, {
                    fileName: "[project]/portal/src/frontend/components/Hero/index.tsx",
                    lineNumber: 51,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/portal/src/frontend/components/Hero/index.tsx",
            lineNumber: 40,
            columnNumber: 13
        }, this)
    }, void 0, false, {
        fileName: "[project]/portal/src/frontend/components/Hero/index.tsx",
        lineNumber: 21,
        columnNumber: 9
    }, this);
}
}),
"[project]/portal/src/frontend/common/registry.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "componentRegistry",
    ()=>componentRegistry
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$components$2f$Hero$2f$index$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/frontend/components/Hero/index.tsx [app-rsc] (ecmascript)");
;
const componentRegistry = {
    "bradesco-clone/components/sections/hero": __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$components$2f$Hero$2f$index$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Hero"]
};
}),
"[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Page
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/aem/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$common$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/frontend/common/registry.ts [app-rsc] (ecmascript)");
;
;
;
async function Page({ params }) {
    const { slug } = await params;
    const page = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchPage"])(slug.join('/'));
    // Debug: mostra erro se page for null
    if (!page) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            style: {
                padding: '2rem'
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                    children: "Erro ao carregar página"
                }, void 0, false, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 13,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: [
                        "Path: /",
                        slug.join('/')
                    ]
                }, void 0, true, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 14,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: "Verifique se o AEM está rodando na porta 4502"
                }, void 0, false, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 15,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/portal/src/app/[...slug]/page.tsx",
            lineNumber: 12,
            columnNumber: 13
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        "data-aue-resource": `urn:aemconnection:${page.path}`,
        "data-aue-type": "container",
        "data-aue-label": "Page Container",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                children: page.title || 'Sem título'
            }, void 0, false, {
                fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                lineNumber: 26,
                columnNumber: 13
            }, this),
            page.sections?.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    padding: '2rem',
                    textAlign: 'center',
                    color: '#666',
                    border: '2px dashed #ccc',
                    margin: '2rem 0'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Página vazia. Abra no Universal Editor para adicionar componentes."
                    }, void 0, false, {
                        fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                        lineNumber: 30,
                        columnNumber: 21
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        style: {
                            fontSize: '0.9rem',
                            color: '#999'
                        },
                        children: "Acesse: https://experience.adobe.com/#/@bancobradesco/aem/editor/canvas/https://SEU-TUNNEL.loca.lt/html/home"
                    }, void 0, false, {
                        fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                        lineNumber: 31,
                        columnNumber: 21
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                lineNumber: 29,
                columnNumber: 17
            }, this),
            page.sections?.map((section)=>{
                const Component = __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$common$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"][section.resourceType];
                return Component ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Component, {
                    ...section.data
                }, section.id, false, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 40,
                    columnNumber: 21
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        padding: '1rem',
                        border: '1px dashed #ccc'
                    },
                    children: [
                        "Componente não encontrado: ",
                        section.resourceType
                    ]
                }, section.id, true, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 42,
                    columnNumber: 21
                }, this);
            })
        ]
    }, void 0, true, {
        fileName: "[project]/portal/src/app/[...slug]/page.tsx",
        lineNumber: 21,
        columnNumber: 9
    }, this);
}
}),
"[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__89fa09e9._.js.map