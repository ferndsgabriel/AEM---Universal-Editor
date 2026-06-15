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
/**
 * Client AEM — padrão ToStudy (sem Java).
 *
 * Busca o JSON bruto do JCR via .infinity.json (export profundo) e
 * normaliza para o formato de página consumido pelo [...slug]/page.tsx.
 *
 * Inclui editorContentPath/editorContainerPath — paths usados pelo
 * Universal Editor para anotar o wrapper (page-meta) e o container editorial.
 */ const AEM_HOST = process.env.AEM_HOST || 'http://localhost:4502';
const AEM_AUTH_USER = process.env.AEM_AUTH_USER || 'admin';
const AEM_AUTH_PASS = process.env.AEM_AUTH_PASS || 'admin';
const AEM_CONTENT_PREFIX = process.env.AEM_CONTENT_PREFIX || '/content/bradesco-clone';
function emptyPage(pagePath, title = 'Nova Página') {
    return {
        title,
        path: pagePath,
        editorContentPath: `${pagePath}/jcr:content`,
        editorContainerPath: `${pagePath}/jcr:content/root`,
        sections: []
    };
}
async function fetchPage(path) {
    const pagePath = `${AEM_CONTENT_PREFIX}/${path}`;
    // .infinity.json — exporta a árvore completa do nó (sem precisar de Sling Model Java)
    const url = `${AEM_HOST}${pagePath}.infinity.json`;
    console.log(`[AEM] Fetching: ${url}`);
    try {
        const response = await fetch(url, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${AEM_AUTH_USER}:${AEM_AUTH_PASS}`).toString('base64')}`
            }
        });
        console.log(`[AEM] Response status: ${response.status}`);
        // Página não existe — retorna vazia para o UE poder criar conteúdo
        if (response.status === 404) {
            console.log(`[AEM] Página não existe, retornando vazia: ${path}`);
            return emptyPage(pagePath);
        }
        if (!response.ok) {
            console.error(`[AEM] Erro HTTP ${response.status}: ${url}`);
            return emptyPage(pagePath, 'Nova Página (Erro HTTP)');
        }
        const raw = await response.json();
        const content = raw['jcr:content'];
        console.log(`[AEM] JSON recebido, tem jcr:content?`, !!content);
        if (!content) {
            return emptyPage(pagePath);
        }
        // Seções: nós filhos de jcr:content/root com sling:resourceType
        const root = content.root || {};
        const sections = Object.entries(root).filter(([key, value])=>!key.startsWith('jcr:') && typeof value === 'object' && value !== null && value['sling:resourceType']).map(([id, value])=>{
            const node = value;
            // Remove propriedades jcr:* — o resto vira props do componente
            const data = Object.fromEntries(Object.entries(node).filter(([k])=>!k.startsWith('jcr:') && !k.startsWith('sling:')));
            return {
                id,
                resourceType: node['sling:resourceType'],
                path: `${pagePath}/jcr:content/root/${id}`,
                data
            };
        });
        return {
            title: content['jcr:title'] || 'Sem título',
            path: pagePath,
            editorContentPath: `${pagePath}/jcr:content`,
            editorContainerPath: `${pagePath}/jcr:content/root`,
            sections
        };
    } catch (err) {
        console.error(`[AEM] Erro de rede/fetch: ${err}`);
        return emptyPage(pagePath, 'Nova Página (Erro de Conexão)');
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
"[project]/portal/src/server/editor/definitions.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Definições do Universal Editor — padrão ToStudy (Pages pathway).
 *
 * - component-definition: componentes disponíveis no picker do UE.
 *   Cada componente tem um template JCR — o UE cria o nó com esses valores
 *   ao arrastar o componente para a página (SEM precisar de Java).
 * - model-definition: campos editáveis exibidos no painel lateral.
 * - filter-definition: quais componentes podem ser inseridos em cada container.
 */ __turbopack_context__.s([
    "RESOURCE_TYPE_BASE",
    ()=>RESOURCE_TYPE_BASE,
    "buildComponentDefinitions",
    ()=>buildComponentDefinitions,
    "buildFilterDefinitions",
    ()=>buildFilterDefinitions,
    "buildModelDefinitions",
    ()=>buildModelDefinitions
]);
const RESOURCE_TYPE_BASE = "bradesco-clone/components/sections";
function buildComponentDefinitions() {
    return {
        groups: [
            {
                title: "Bradesco Clone",
                id: "bradesco-clone",
                components: [
                    {
                        title: "Hero",
                        id: "bradesco-clone--hero-v1",
                        description: "Seção hero com título e subtítulo",
                        plugins: {
                            aem: {
                                page: {
                                    resourceType: `${RESOURCE_TYPE_BASE}/hero`,
                                    template: {
                                        sectionType: "hero",
                                        version: "v1",
                                        title: "",
                                        subtitle: ""
                                    }
                                }
                            }
                        }
                    }
                ]
            }
        ],
        page: {
            resourceType: "bradesco-clone/components/page",
            model: "page"
        }
    };
}
function buildModelDefinitions() {
    return [
        {
            id: "hero",
            fields: [
                {
                    component: "text",
                    name: "title",
                    label: "Título",
                    valueType: "string",
                    value: ""
                },
                {
                    component: "text",
                    name: "subtitle",
                    label: "Subtítulo",
                    valueType: "string",
                    value: ""
                }
            ]
        },
        {
            id: "page-meta",
            fields: [
                {
                    component: "text",
                    name: "pageTitle",
                    label: "Título da Página",
                    valueType: "string",
                    value: ""
                }
            ]
        }
    ];
}
function buildFilterDefinitions() {
    return [
        {
            id: "page-sections",
            components: [
                "bradesco-clone--hero-v1"
            ]
        }
    ];
}
}),
"[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Page
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * Rota catch-all — padrão ToStudy.
 *
 * 1. Busca a página no AEM (JSON bruto do JCR, sem Java)
 * 2. Injeta scripts inline do UE (component-definition e filter-definition)
 * 3. Wrapper anotado como page-meta + <main> como container editorial
 * 4. Resolve seções via registry e renderiza
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/aem/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$common$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/frontend/common/registry.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/editor/props.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$definitions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/editor/definitions.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const isProduction = ("TURBOPACK compile-time value", "local") === 'production';
async function Page({ params }) {
    const { slug } = await params;
    const page = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchPage"])(slug.join('/'));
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
                    lineNumber: 27,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: [
                        "Path: /",
                        slug.join('/')
                    ]
                }, void 0, true, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 28,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: "Verifique se o AEM está rodando na porta 4502"
                }, void 0, false, {
                    fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                    lineNumber: 29,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/portal/src/app/[...slug]/page.tsx",
            lineNumber: 26,
            columnNumber: 13
        }, this);
    }
    const editorEnabled = !isProduction;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
            resource: page.editorContentPath,
            type: 'component',
            model: 'page-meta',
            label: 'Propriedades da Página'
        }),
        children: [
            editorEnabled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
                type: "application/vnd.adobe.aue.component+json",
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify((0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$definitions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildComponentDefinitions"])())
                }
            }, void 0, false, {
                fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                lineNumber: 47,
                columnNumber: 17
            }, this),
            editorEnabled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
                type: "application/vnd.adobe.aue.filter+json",
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify((0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$definitions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildFilterDefinitions"])())
                }
            }, void 0, false, {
                fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                lineNumber: 57,
                columnNumber: 17
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                style: {
                    position: 'relative',
                    minHeight: '50vh'
                },
                ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                    resource: page.editorContainerPath,
                    type: 'container',
                    label: 'Seções da Página',
                    filter: 'page-sections'
                }),
                children: [
                    page.sections?.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#666',
                            border: '2px dashed #ccc',
                            margin: '2rem'
                        },
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "Página vazia. Use o painel do Universal Editor para adicionar componentes."
                        }, void 0, false, {
                            fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                            lineNumber: 76,
                            columnNumber: 25
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                        lineNumber: 75,
                        columnNumber: 21
                    }, this),
                    page.sections?.map((section)=>{
                        const Component = __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$frontend$2f$common$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"][section.resourceType];
                        return Component ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Component, {
                            ...section.data,
                            _path: section.path
                        }, section.id, false, {
                            fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                            lineNumber: 83,
                            columnNumber: 25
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
                            lineNumber: 85,
                            columnNumber: 25
                        }, this);
                    })
                ]
            }, void 0, true, {
                fileName: "[project]/portal/src/app/[...slug]/page.tsx",
                lineNumber: 65,
                columnNumber: 13
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/portal/src/app/[...slug]/page.tsx",
        lineNumber: 37,
        columnNumber: 9
    }, this);
}
}),
"[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/portal/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1474b995._.js.map