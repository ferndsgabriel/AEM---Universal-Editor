module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/portal/src/server/editor/definitions.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/portal/src/app/api/universal-editor/model-definition/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/portal/src/server/editor/definitions.ts [app-route] (ecmascript)");
;
;
const isProduction = ("TURBOPACK compile-time value", "local") === "production";
async function GET() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$portal$2f$src$2f$server$2f$editor$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildModelDefinitions"])(), {
        headers: {
            "Cache-Control": "no-store"
        }
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__b713235f._.js.map