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
"[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MODEL_ID",
    ()=>MODEL_ID,
    "default",
    ()=>__TURBOPACK__default__export__,
    "load",
    ()=>load
]);
const MODEL_ID = "html-shared--hero";
const definition = {
    modelId: MODEL_ID,
    name: "hero",
    version: "v1",
    title: "Hero Section",
    description: "Seção hero com título, subtítulo e imagem de fundo",
    group: "html/_shared",
    icon: "image",
    fields: [
        {
            name: "title",
            label: "Título",
            type: "text"
        },
        {
            name: "subtitle",
            label: "Subtítulo",
            type: "text"
        },
        {
            name: "image",
            label: "Imagem",
            type: "asset",
            filter: {
                mimeTypes: [
                    "image/png",
                    "image/jpeg",
                    "image/webp"
                ],
                path: "/content/dam/bradesco"
            }
        }
    ]
};
const __TURBOPACK__default__export__ = definition;
const load = ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-route] (ecmascript, async loader)");
}),
"[project]/src/common/generated/registry/html-shared.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// ============================================================
// AUTO-GENERATED — não edite manualmente.
// Execute: npm run generate:registries
// ============================================================
__turbopack_context__.s([
    "htmlSharedEntries",
    ()=>htmlSharedEntries
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-route] (ecmascript)");
;
const htmlSharedEntries = [
    [
        "html/_shared/hero@v1",
        {
            definition: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"],
            load: ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-route] (ecmascript, async loader)"),
            loadMapper: ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/mapper.ts [app-route] (ecmascript, async loader)")
        }
    ]
];
}),
"[project]/src/common/generated/registry/index.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// ============================================================
// AUTO-GENERATED — não edite manualmente.
// Execute: npm run generate:registries
// ============================================================
__turbopack_context__.s([
    "componentRegistry",
    ()=>componentRegistry,
    "groupIndex",
    ()=>groupIndex
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/generated/registry/html-shared.ts [app-route] (ecmascript)");
;
const componentRegistry = new Map([
    ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["htmlSharedEntries"]
]);
const groupIndex = new Map([
    [
        "html/_shared",
        new Set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["htmlSharedEntries"].map(([k])=>k))
    ]
]);
}),
"[project]/src/common/sites/auto-registry.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Auto-Registry de Componentes
 *
 * Fachada sobre os registries gerados automaticamente por:
 *   scripts/generate-component-registries.ts
 *
 * Os registries ficam em src/common/generated/registry/ e são recriados
 * a cada build (prebuild / predev) sem usar require.context, garantindo
 * compatibilidade com Turbopack (Next.js 16+).
 *
 * Nunca edite os arquivos em generated/registry/ manualmente.
 * Para adicionar um componente: crie o definition.ts e rode o script.
 */ __turbopack_context__.s([
    "getAllComponents",
    ()=>getAllComponents,
    "getSingletonTypes",
    ()=>getSingletonTypes
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/generated/registry/index.ts [app-route] (ecmascript)");
;
function getAllComponents() {
    return [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["componentRegistry"].values()
    ].map((entry)=>entry.definition);
}
function getSingletonTypes() {
    const singletons = new Set();
    for (const entry of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["componentRegistry"].values()){
        if (entry.definition.singleton) {
            singletons.add(entry.definition.name);
        }
    }
    return singletons;
}
}),
"[project]/src/server/editor/providers/aem/definitions.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "__UE_TEST_ONLY__",
    ()=>__UE_TEST_ONLY__,
    "buildUEComponentDefinitions",
    ()=>buildUEComponentDefinitions,
    "buildUEComponentGroups",
    ()=>buildUEComponentGroups,
    "buildUEFilterDefinitions",
    ()=>buildUEFilterDefinitions,
    "buildUEFilterForGroups",
    ()=>buildUEFilterForGroups,
    "buildUEFullComponentDefinitions",
    ()=>buildUEFullComponentDefinitions,
    "buildUEModelDefinitions",
    ()=>buildUEModelDefinitions,
    "buildUESubItemComponentDefinitions",
    ()=>buildUESubItemComponentDefinitions
]);
/**
 * Constrói dinamicamente as definições de componentes, modelos e filtros
 * para o Universal Editor, a partir do auto-registry de componentes.
 *
 * Usa o pathway Pages (plugins.aem.page): componentes são nós JCR filhos
 * de jcr:content/root — padrão Adobe AEM.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/sites/auto-registry.ts [app-route] (ecmascript)");
;
const RESOURCE_TYPE_BASE = "portal-banco-bradesco/components/sections";
/**
 * Retorna o valor default para um campo no template JCR do componente.
 * Multifield usa sub-nós — não há valor default no template.
 */ function fieldDefaultValue(field) {
    switch(field.type){
        case "boolean":
            return false;
        case "number":
            return 0;
        case "multifield":
            // Sub-nós JCR não têm default no template do UE
            return undefined;
        default:
            return "";
    }
}
function buildUEComponentDefinitions(allowedGroups) {
    let definitions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllComponents"])();
    if (allowedGroups && allowedGroups.length > 0) {
        definitions = definitions.filter((def)=>allowedGroups.includes(def.group));
    }
    // Agrupa por group
    const groupMap = new Map();
    for (const def of definitions){
        const existing = groupMap.get(def.group) ?? [];
        groupMap.set(def.group, [
            ...existing,
            def
        ]);
    }
    const groups = [];
    for (const [group, defs] of groupMap){
        const components = defs.map((def)=>{
            // ── Pages (JCR) pathway ─────────────────────────────────────────────────
            // Template: sectionType + version + defaults de cada field.
            // IMPORTANTE: "version" deve estar no template para que o nó JCR criado
            // pelo UE já nasça com a versão correta. Sem isso, o Sling Model usa o
            // fallback "v1" para qualquer componente inserido — inclusive v2, v3…
            const template = {
                sectionType: def.name,
                version: def.version,
                componentGroup: def.group
            };
            for (const field of def.fields){
                if (field.type === "multifield") {
                    // Array flat: valor inicial vazio. O UE serializa os itens como
                    // propriedade JSON do nó da seção — não usa sub-nós JCR.
                    template[field.name] = [];
                } else {
                    const defaultVal = fieldDefaultValue(field);
                    if (defaultVal !== undefined) {
                        template[field.name] = defaultVal;
                    }
                }
            }
            return {
                title: `${def.title} (${def.version})`,
                id: `${def.group}--${def.name}-${def.version}`,
                description: def.description,
                plugins: {
                    aem: {
                        page: {
                            resourceType: `${RESOURCE_TYPE_BASE}/${def.name}`,
                            template
                        }
                    }
                }
            };
        });
        groups.push({
            title: group,
            id: group.replace(/\//g, "-"),
            components
        });
    }
    return {
        groups,
        page: {
            resourceType: "portal-banco-bradesco/components/page",
            model: "page"
        }
    };
}
function buildUESubItemComponentDefinitions() {
    const definitions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllComponents"])();
    const subItemGroups = [];
    const seenSubItems = new Set();
    for (const def of definitions){
        for (const subItem of def.subItems ?? []){
            if (seenSubItems.has(subItem.id)) continue;
            seenSubItems.add(subItem.id);
            // Template do sub-item: só os campos (sem sectionType/version)
            const template = {
                "jcr:primaryType": "nt:unstructured"
            };
            for (const field of subItem.fields){
                template[field.name] = field.type === "boolean" ? false : field.type === "number" ? 0 : "";
            }
            const groupId = `${def.group}-items`;
            let group = subItemGroups.find((g)=>g.id === groupId);
            if (!group) {
                group = {
                    title: `${def.group} (items)`,
                    id: groupId,
                    components: []
                };
                subItemGroups.push(group);
            }
            group.components.push({
                title: subItem.title,
                id: subItem.id,
                plugins: {
                    aem: {
                        page: {
                            resourceType: `portal-banco-bradesco/components/items/${subItem.id}`,
                            template
                        }
                    }
                }
            });
        }
    }
    return {
        groups: subItemGroups,
        page: {
            resourceType: "portal-banco-bradesco/components/page",
            model: "page"
        }
    };
}
/**
 * Mapeia o tipo do ComponentField para o componente UE do model-definition.
 */ function mapFieldToUEComponent(field) {
    const result = mapFieldToUEComponentInner(field);
    if (field.condition) {
        result.condition = field.condition;
    }
    if (field.description) {
        result.description = field.description;
    }
    // Propaga filter.path como validation.rootPath (formato esperado pelo UE)
    if (field.filter?.path) {
        result.validation = {
            ...result.validation ?? {},
            rootPath: field.filter.path
        };
    }
    if (field.filter) {
        result.filter = field.filter;
    }
    if (field.path) {
        result.path = field.path;
    }
    if (field.model) {
        result.model = field.model;
    }
    return result;
}
function logLegacyReferenceField(field) {
    console.warn(`[UE Mapping] Legacy "reference" field detected: ${field.name}. ` + `Please migrate to "asset", "content", "fragment" or ` + `"experience-fragment".`);
}
function mapFieldToUEComponentInner(field) {
    switch(field.type){
        case "text":
        case "link":
            return {
                component: "text",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: ""
            };
        case "richtext":
            // Sem `value: ""` — o UE carrega do JCR. Com value padrão, ao re-editar
            // um item de container, o UE pode usar o default vazio em vez do valor JCR.
            return {
                component: "richtext",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "asset":
            return {
                component: "reference",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "content":
            return {
                component: "aem-content",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "fragment":
            return {
                component: "aem-content-fragment",
                name: field.name,
                label: field.label,
                valueType: "string",
                ...field.model ? {
                    model: field.model
                } : {}
            };
        case "experience-fragment":
            return {
                component: "aem-experience-fragment",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "reference":
            logLegacyReferenceField(field);
            return {
                component: "aem-content",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "boolean":
            return {
                component: "boolean",
                name: field.name,
                label: field.label,
                valueType: "boolean",
                value: false
            };
        case "number":
            return {
                component: "number",
                name: field.name,
                label: field.label,
                valueType: "number",
                value: 0
            };
        case "select":
            return {
                component: "select",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: field.options?.[0]?.value ?? "",
                options: field.options?.map((o)=>({
                        name: o.label,
                        value: o.value
                    })) ?? []
            };
        case "textarea":
            return {
                component: "textarea",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: ""
            };
        case "multiselect":
            return {
                component: "multiselect",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: "",
                options: field.options?.map((o)=>({
                        name: o.label,
                        value: o.value
                    })) ?? []
            };
        case "checkbox-group":
            return {
                component: "checkbox-group",
                name: field.name,
                label: field.label,
                valueType: "string[]",
                options: field.options?.map((o)=>({
                        name: o.label,
                        value: o.value
                    })) ?? []
            };
        case "radio-group":
            return {
                component: "radio-group",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: field.options?.[0]?.value ?? "",
                options: field.options?.map((o)=>({
                        name: o.label,
                        value: o.value
                    })) ?? []
            };
        case "aem-content":
            return {
                component: "aem-content",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: ""
            };
        case "aem-tag":
            return {
                component: "aem-tag",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "aem-content-fragment":
            return {
                component: "aem-content-fragment",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "aem-experience-fragment":
            return {
                component: "aem-experience-fragment",
                name: field.name,
                label: field.label,
                valueType: "string"
            };
        case "date-time":
            return {
                component: "date-time",
                name: field.name,
                label: field.label,
                valueType: "date"
            };
        case "container":
            return {
                component: "container",
                name: field.name,
                label: field.label,
                fields: (field.fields ?? []).map((f)=>mapFieldToUEComponent(f))
            };
        case "tab":
            return {
                component: "tab",
                name: field.name,
                label: field.label
            };
        case "multifield":
            // O UE não tem component "multifield" — usa "container" com multi: true
            // Ref: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/developing/universal-editor/field-types
            // IMPORTANTE: NÃO definir valueType aqui — com valueType: "string[]" o UE
            // serializa cada item como string JSON no JCR, o que impede o richtext de
            // carregar o valor existente ao re-editar, causando perda de dados.
            return {
                component: "container",
                name: field.name,
                label: field.label,
                multi: true,
                // Campos internos — cada item do multifield tem esses campos
                fields: (field.fields ?? []).map((f)=>mapFieldToUEComponent(f))
            };
        default:
            return {
                component: "text",
                name: field.name,
                label: field.label,
                valueType: "string",
                value: ""
            };
    }
}
function buildUEModelDefinitions() {
    const definitions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllComponents"])();
    const byModelId = new Map();
    for (const def of definitions){
        const defs = byModelId.get(def.modelId) ?? [];
        defs.push(def);
        byModelId.set(def.modelId, defs);
    }
    const sectionModels = [
        ...byModelId.entries()
    ].flatMap(([modelId, defs])=>{
        // Mescla campos de todas as versões, sem duplicatas (first-wins por nome)
        const fieldMap = new Map();
        for (const def of defs){
            for (const field of def.fields){
                if (!fieldMap.has(field.name)) {
                    fieldMap.set(field.name, mapFieldToUEComponent(field));
                }
            }
        }
        // Ordena versões para que o select fique consistente
        const sortedVersions = [
            ...defs
        ].sort((a, b)=>a.version.localeCompare(b.version, undefined, {
                numeric: true
            })).map((d)=>({
                name: d.version,
                value: d.version
            }));
        const versionField = {
            component: "select",
            name: "version",
            label: "Versão do componente",
            valueType: "string",
            value: sortedVersions[0]?.value ?? "v1",
            options: sortedVersions
        };
        return [
            {
                id: modelId,
                fields: [
                    ...fieldMap.values(),
                    versionField
                ]
            }
        ];
    });
    // Modelos para sub-items (ex: faq-item)
    const subItemModels = [];
    for (const def of definitions){
        for (const subItem of def.subItems ?? []){
            if (subItemModels.some((m)=>m.id === subItem.id)) continue;
            subItemModels.push({
                id: subItem.id,
                fields: subItem.fields.map((f)=>mapFieldToUEComponent(f))
            });
        }
    }
    // Grupos disponíveis — derivados das definições de componentes para popular o multiselect
    const allGroups = [
        ...new Set(definitions.map((def)=>def.group))
    ].sort();
    // Modelo de propriedades da página — espelha os campos da dialog de página do AEM.
    // Definido aqui (global endpoint) para sobreviver à substituição do script src async
    // que o UE faz ao processar múltiplos model+json scripts.
    const pageMetaModel = {
        id: "page-meta",
        fields: [
            // ── Aba: Geral ──────────────────────────────────────────────────────
            {
                component: "tab",
                name: "tab-geral",
                label: "Geral"
            },
            {
                component: "text",
                name: "pageTitle",
                label: "Título da Página",
                valueType: "string",
                value: "",
                description: "Exibido no título da janela do browser."
            },
            {
                component: "textarea",
                name: "description",
                label: "Descrição",
                valueType: "string"
            },
            {
                component: "text",
                name: "gtmContainerId",
                label: "GTM Container ID",
                valueType: "string",
                value: "",
                description: "Ex: GTM-XXXXXXX"
            },
            {
                component: "boolean",
                name: "showBIA",
                label: "Exibir BIA",
                valueType: "boolean",
                value: false,
                description: "Exibe o botão flutuante do assistente virtual BIA."
            },
            // ── Aba: SEO & Social ─────────────────────────────────────────────────────────
            {
                component: "tab",
                name: "tab-seo",
                label: "SEO & Social"
            },
            {
                component: "text",
                name: "metaTitle",
                label: "Título SEO",
                valueType: "string",
                value: "",
                description: "Exibido nos resultados de busca. Se vazio, usa o Título da Página."
            },
            {
                component: "textarea",
                name: "metaDescription",
                label: "Descrição SEO",
                valueType: "string",
                description: "Resumo exibido nos resultados de busca (recomendado: até 160 caracteres)."
            },
            {
                component: "text",
                name: "metaKeywords",
                label: "Palavras-chave SEO",
                valueType: "string",
                value: "",
                description: "Separadas por vírgula."
            },
            {
                component: "text",
                name: "canonicalUrl",
                label: "URL Canônica",
                valueType: "string",
                value: "",
                description: "Deixe vazio para usar a URL atual da página."
            },
            {
                component: "text",
                name: "ogTitle",
                label: "Título Open Graph",
                valueType: "string",
                value: "",
                description: "Título ao compartilhar em redes sociais. Se vazio, usa o Título SEO."
            },
            {
                component: "textarea",
                name: "ogDescription",
                label: "Descrição Open Graph",
                valueType: "string",
                description: "Descrição ao compartilhar. Se vazio, usa a Descrição SEO."
            },
            {
                component: "aem-content",
                name: "ogImage",
                label: "Imagem Open Graph",
                valueType: "string",
                description: "Imagem ao compartilhar (recomendado: 1200×630px)."
            },
            {
                component: "select",
                name: "ogType",
                label: "Tipo Open Graph",
                valueType: "string",
                value: "website",
                options: [
                    {
                        name: "Website",
                        value: "website"
                    },
                    {
                        name: "Artigo",
                        value: "article"
                    }
                ]
            },
            // ── Aba: Layout ──────────────────────────────────────────────────────
            {
                component: "tab",
                name: "tab-layout",
                label: "Layout"
            },
            {
                component: "select",
                name: "segment",
                label: "Segmento Visual",
                valueType: "string",
                value: "classic",
                options: [
                    {
                        name: "Classic",
                        value: "classic"
                    },
                    {
                        name: "Exclusive",
                        value: "exclusive"
                    },
                    {
                        name: "Prime",
                        value: "prime"
                    },
                    {
                        name: "Principal",
                        value: "principal"
                    },
                    {
                        name: "Private",
                        value: "private"
                    },
                    {
                        name: "Pessoa Jurídica",
                        value: "pessoajuridica"
                    },
                    {
                        name: "Corporate",
                        value: "corporate"
                    },
                    {
                        name: "Landing Page",
                        value: "landingpage"
                    },
                    {
                        name: "Next",
                        value: "next"
                    },
                    {
                        name: "Blog Tech",
                        value: "blogtech"
                    }
                ]
            },
            {
                component: "select",
                name: "dsMode",
                label: "Design System",
                valueType: "string",
                value: "none",
                description: "Define o que é carregado do Design System Bradesco nesta página.",
                options: [
                    {
                        name: "Não usar",
                        value: "none"
                    },
                    {
                        name: "Somente Tokens (CSS)",
                        value: "tokens-only"
                    },
                    {
                        name: "Completo (CSS + JS)",
                        value: "full"
                    }
                ]
            },
            {
                component: "select",
                name: "dsVersion",
                label: "Versão do Design System",
                valueType: "string",
                value: "1.33.6",
                description: "Versão do DS Liquid carregada nesta página.",
                condition: {
                    "!==": [
                        {
                            var: "dsMode"
                        },
                        "none"
                    ]
                },
                options: [
                    {
                        name: "1.33.6",
                        value: "1.33.6"
                    },
                    {
                        name: "1.34.0",
                        value: "1.34.0"
                    },
                    {
                        name: "1.35.0",
                        value: "1.35.0"
                    },
                    {
                        name: "1.36.0",
                        value: "1.36.0"
                    }
                ]
            },
            // Header / Footer
            {
                component: "select",
                name: "hfShow",
                label: "Header/Footer — Exibir",
                valueType: "string",
                value: "both",
                options: [
                    {
                        name: "Header e Footer",
                        value: "both"
                    },
                    {
                        name: "Somente Header",
                        value: "header"
                    },
                    {
                        name: "Somente Footer",
                        value: "footer"
                    },
                    {
                        name: "Nenhum",
                        value: "none"
                    }
                ]
            },
            {
                component: "select",
                name: "hfType",
                label: "Header/Footer — Tipo",
                valueType: "string",
                value: "classic",
                options: [
                    {
                        name: "Classic",
                        value: "classic"
                    },
                    {
                        name: "Exclusive",
                        value: "exclusive"
                    },
                    {
                        name: "Prime",
                        value: "prime"
                    },
                    {
                        name: "Principal",
                        value: "principal"
                    },
                    {
                        name: "Private",
                        value: "private"
                    },
                    {
                        name: "Pessoa Jurídica",
                        value: "pessoajuridica"
                    },
                    {
                        name: "Corporate",
                        value: "corporate"
                    },
                    {
                        name: "Landing Page",
                        value: "landingpage"
                    },
                    {
                        name: "Next",
                        value: "next"
                    },
                    {
                        name: "Blog Tech",
                        value: "blogtech"
                    }
                ]
            },
            {
                component: "select",
                name: "hfProduct",
                label: "Header/Footer — Produto",
                valueType: "string",
                value: "",
                description: "Produto para personalização do header/footer.",
                options: [
                    {
                        name: "(nenhum)",
                        value: ""
                    },
                    {
                        name: "Imóveis",
                        value: "imoveis"
                    },
                    {
                        name: "Consórcios",
                        value: "consorcios"
                    },
                    {
                        name: "Cartões",
                        value: "cartoes"
                    }
                ]
            },
            // ── Aba: Seções ──────────────────────────────────────────────────────
            {
                component: "tab",
                name: "tab-secoes",
                label: "Seções"
            },
            {
                component: "multiselect",
                name: "componentGroups",
                label: "Grupos de Componentes",
                valueType: "string[]",
                description: "Define quais grupos de componentes ficam disponíveis no picker ao inserir seções nesta página.",
                options: allGroups.map((g)=>({
                        name: g,
                        value: g
                    }))
            }
        ]
    };
    return [
        ...sectionModels,
        ...subItemModels,
        pageMetaModel
    ];
}
function buildUEFilterDefinitions() {
    return buildUEFilterForGroups([]);
}
function buildUEFilterForGroups(groups) {
    const definitions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllComponents"])();
    // Array vazio = sem restrição (fallback para o filtro global)
    const allowed = groups.length > 0 ? definitions.filter((def)=>groups.includes(def.group)) : definitions;
    const componentIds = allowed.map((def)=>`${def.group}--${def.name}-${def.version}`);
    const filters = [
        {
            id: "page-sections",
            components: componentIds
        }
    ];
    // Um filtro por sub-item (ex: { id: "faq-item", components: ["faq-item"] })
    const seenSubItems = new Set();
    for (const def of allowed){
        for (const subItem of def.subItems ?? []){
            if (!seenSubItems.has(subItem.id)) {
                seenSubItems.add(subItem.id);
                filters.push({
                    id: subItem.id,
                    components: [
                        subItem.id
                    ]
                });
            }
        }
    }
    return filters;
}
function buildUEFullComponentDefinitions(allowedGroups) {
    const componentDefs = buildUEComponentDefinitions(allowedGroups);
    const subItemDefs = buildUESubItemComponentDefinitions();
    return {
        ...componentDefs,
        groups: [
            ...componentDefs.groups,
            ...subItemDefs.groups
        ]
    };
}
function buildUEComponentGroups() {
    const definitions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllComponents"])();
    const groups = [
        ...new Set(definitions.map((def)=>def.group))
    ].sort();
    return groups;
}
const __UE_TEST_ONLY__ = {
    mapFieldToUEComponent
};
}),
"[project]/src/server/editor/providers/aem/editor.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * AEM Universal Editor Plugin
 *
 * Embrulha o módulo existente de definições de componentes AEM atrás da
 * interface EditorPlugin. Toda a lógica específica do UE permanece em
 * @/server/aem/component-definitions — este arquivo é um adapter.
 */ __turbopack_context__.s([
    "aemEditorPlugin",
    ()=>aemEditorPlugin
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/providers/aem/definitions.ts [app-route] (ecmascript)");
;
const aemEditorPlugin = {
    isEnabled: ()=>true,
    getComponentDefinitions: (allowedGroups)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEComponentDefinitions"])(allowedGroups),
    getSubItemComponentDefinitions: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUESubItemComponentDefinitions"])(),
    getFullComponentDefinitions: (allowedGroups)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEFullComponentDefinitions"])(allowedGroups),
    getModelDefinitions: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEModelDefinitions"])(),
    getFilterDefinitions: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEFilterDefinitions"])(),
    getFilterForGroups: (groups)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEFilterForGroups"])(groups),
    getComponentGroups: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$definitions$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUEComponentGroups"])()
};
}),
"[project]/src/server/editor/noop-editor.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * No-op Editor Plugin
 *
 * Usado quando o provedor CMS ativo não possui um editor visual,
 * ou quando a funcionalidade do editor está explicitamente desativada.
 *
 * Retorna valores padrão seguros (arrays/objetos vazios) para todos os métodos.
 */ __turbopack_context__.s([
    "noopEditorPlugin",
    ()=>noopEditorPlugin
]);
const noopEditorPlugin = {
    isEnabled: ()=>false,
    getComponentDefinitions: ()=>({
            groups: []
        }),
    getSubItemComponentDefinitions: ()=>({
            groups: []
        }),
    getFullComponentDefinitions: ()=>({
            groups: []
        }),
    getModelDefinitions: ()=>[],
    getFilterDefinitions: ()=>[],
    getFilterForGroups: ()=>[],
    getComponentGroups: ()=>[]
};
}),
"[project]/src/server/editor/index.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Editor Plugin Factory
 *
 * Seleciona o plugin de editor ativo com base na variável de ambiente CMS_PROVIDER.
 * As rotas da API e o page.tsx usam isso em vez de importar diretamente de
 * @/server/aem/component-definitions.
 *
 * Adicionando um novo editor:
 *   1. Crie `src/server/editor/<name>-editor.ts` implementando EditorPlugin
 *   2. Adicione um case no switch abaixo
 *   3. As 4 rotas da API + page.tsx usarão automaticamente o novo editor
 *
 * Desativando o editor:
 *   Defina CMS_PROVIDER para qualquer valor diferente de "aem" — o noop plugin
 *   retorna respostas vazias e isEnabled() === false.
 */ __turbopack_context__.s([
    "editorPlugin",
    ()=>editorPlugin
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$editor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/providers/aem/editor.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$noop$2d$editor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/noop-editor.ts [app-route] (ecmascript)");
;
;
function getEditorPlugin() {
    const provider = process.env.CMS_PROVIDER ?? "aem";
    switch(provider){
        case "aem":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$providers$2f$aem$2f$editor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["aemEditorPlugin"];
        default:
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$noop$2d$editor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["noopEditorPlugin"];
    }
}
const editorPlugin = getEditorPlugin();
}),
"[project]/src/app/api/universal-editor/model-definition/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
/**
 * Universal Editor — Model Definition Endpoint
 * GET /api/universal-editor/model-definition
 *
 * Retorna as definições de modelos (campos/propriedades) de cada componente,
 * geradas dinamicamente a partir do auto-registry.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/index.ts [app-route] (ecmascript)");
;
;
const isProduction = ("TURBOPACK compile-time value", "local") === "production";
async function GET() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const definitions = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["editorPlugin"].getModelDefinitions();
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(definitions, {
        headers: {
            "Cache-Control": "no-store"
        }
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__ebc01ee6._.js.map