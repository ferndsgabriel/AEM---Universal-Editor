module.exports = [
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/src/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/src/app/[...slug]/error.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/[...slug]/error.tsx [app-rsc] (ecmascript)"));
}),
"[project]/src/server/editor/props.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * CMS Editor Abstraction
 *
 * Proporciona uma maneira agnóstica de CMS para anotar elementos DOM para edição visual.
 * Quando CMS_PROVIDER é "aem", mapeia para os atributos data-aue-* do Adobe Universal Editor.
 * Retorna um objeto vazio para qualquer outro provedor, garantindo zero impacto no DOM fora do AEM.
 *
 * Uso típico:
 *   <div {...getEditorProps({ resource: _path, type: "component", model: "my-model" })} />
 *
 * @see docs/EDITOR_ABSTRACTION.md for full documentation.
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
"[project]/src/server/cms/providers/aem/auth.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getAuthHeader",
    ()=>getAuthHeader
]);
/**
 * Módulo centralizado de autenticação para chamadas ao AEM.
 *
 * Suporta dois modos:
 *
 * 1. **Basic Auth** (local/dev) — user:pass → header `Basic …`
 *    Vars: AEM_AUTH_USER, AEM_AUTH_PASS
 *
 * 2. **IMS OAuth Server-to-Server** (prod/cloud) — client_credentials → Bearer token
 *    Vars: AEM_IMS_CLIENT_ID, AEM_IMS_CLIENT_SECRET, AEM_IMS_SCOPES
 *
 * O modo é determinado automaticamente:
 *   - Se AEM_IMS_CLIENT_ID estiver definido → IMS
 *   - Caso contrário → Basic Auth
 */ const AEM_AUTH_USER = process.env.AEM_AUTH_USER;
const AEM_AUTH_PASS = process.env.AEM_AUTH_PASS;
const AEM_IMS_CLIENT_ID = process.env.AEM_IMS_CLIENT_ID;
const AEM_IMS_CLIENT_SECRET = process.env.AEM_IMS_CLIENT_SECRET;
const AEM_IMS_SCOPES = process.env.AEM_IMS_SCOPES ?? "aem.folders,aem.assets.author,openid,AdobeID";
const AEM_IMS_TOKEN_ENDPOINT = process.env.AEM_IMS_TOKEN_ENDPOINT ?? "https://ims-na1.adobelogin.com/ims/token/v3";
// ─── Token cache (IMS) ──────────────────────────────────────────────────────
let cachedToken = null;
let tokenExpiresAt = 0; // ms since epoch
/**
 * Troca client_credentials por um access_token via Adobe IMS.
 *
 * Endpoint: POST https://ims-na1.adobelogin.com/ims/token/v3
 * Body (form-urlencoded):
 *   grant_type=client_credentials
 *   client_id=...
 *   client_secret=...
 *   scope=...
 *
 * Response: { access_token, token_type, expires_in }
 */ async function fetchIMSToken() {
    if (!AEM_IMS_CLIENT_ID || !AEM_IMS_CLIENT_SECRET) {
        throw new Error("[auth] IMS credentials missing. Set AEM_IMS_CLIENT_ID and AEM_IMS_CLIENT_SECRET.");
    }
    const body = new URLSearchParams({
        grant_type: "client_credentials",
        client_id: AEM_IMS_CLIENT_ID,
        client_secret: AEM_IMS_CLIENT_SECRET,
        scope: AEM_IMS_SCOPES
    });
    const response = await fetch(AEM_IMS_TOKEN_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString(),
        cache: "no-store"
    });
    if (!response.ok) {
        const text = await response.text().catch(()=>"");
        throw new Error(`[auth] IMS token request failed (${response.status}): ${text}`);
    }
    const data = await response.json();
    // Cache com margem de 5 minutos antes da expiração
    cachedToken = data.access_token;
    tokenExpiresAt = Date.now() + (data.expires_in - 300) * 1000;
    return cachedToken;
}
/**
 * Retorna um IMS access_token, reutilizando o cache quando válido.
 */ async function getIMSToken() {
    if (cachedToken && Date.now() < tokenExpiresAt) {
        return cachedToken;
    }
    return fetchIMSToken();
}
function detectAuthMode() {
    if (AEM_IMS_CLIENT_ID) return "ims";
    return "basic";
}
const authMode = detectAuthMode();
async function getAuthHeader() {
    switch(authMode){
        case "ims":
            {
                const token = await getIMSToken();
                return `Bearer ${token}`;
            }
        case "basic":
        default:
            {
                const user = AEM_AUTH_USER ?? "admin";
                const pass = AEM_AUTH_PASS ?? "admin";
                const credentials = Buffer.from(`${user}:${pass}`).toString("base64");
                return `Basic ${credentials}`;
            }
    }
}
}),
"[project]/src/server/cms/providers/aem/client.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * AEM Client
 *
 * Responsável por buscar dados de página do Adobe Experience Manager.
 *
 * DIVERGÊNCIA DO TOSTUDY (necessária): o ToStudy usa o Sling Model Exporter
 * (.model.json), que depende de código Java no AEM. Este portal não tem
 * bundle Java — então lemos o JCR bruto via .infinity.json e montamos o
 * PortalPage aqui (mesma forma de dados, mesma arquitetura nas demais camadas).
 *
 * Implementa a lógica de fallback para paths que terminam com /index, permitindo que
 * URLs como /exemplo resolvam para /exemplo/index no AEM.
 *
 * O cache de conteúdo é gerenciado pelo Next.js Data Cache, com revalidação configurada
 * para 60 segundos em produção. Em ambientes locais, o cache é desabilitado para facilitar
 * o desenvolvimento com dados frescos.
 *
 * Este módulo é consumido pelo AEMAdapter, que mapeia os dados brutos do AEM para o contrato
 * NormalizedPage usado pelo restante do portal.
 */ __turbopack_context__.s([
    "fetchPage",
    ()=>fetchPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/auth.ts [app-rsc] (ecmascript)");
;
const AEM_HOST = process.env.AEM_HOST ?? "http://localhost:4502";
const AEM_CONTENT_PREFIX = process.env.AEM_CONTENT_PREFIX ?? "";
// Tempo de revalidação do Data Cache do Next.js, espelhado ao da página.
// Mantido em sincronia com src/app/[...slug]/page.tsx.
const AEM_ENV = process.env.AEM_ENV ?? "local";
const DATA_CACHE_REVALIDATE = AEM_ENV === "prod" ? 60 : 0;
async function fetchPage(path) {
    // Normaliza o path: remove leading slash, trailing slash e extensão .html
    const cleanPath = path.replace(/^\/+/, "").replace(/\/+$/, "").replace(/\.html$/, "");
    // Tentativa 1: path direto
    const result = await fetchPageDirect(cleanPath);
    if (result !== null) return result;
    // Tentativa 2: path + /index (comportamento padrão de servidor web)
    // Ex: "exemplo" → "exemplo/index"
    return fetchPageDirect(`${cleanPath}/index`);
}
async function fetchPageDirect(cleanPath) {
    const url = `${AEM_HOST}${AEM_CONTENT_PREFIX}/${cleanPath}.infinity.json`;
    // Em local, desabilita o Data Cache para que router.refresh() do Universal Editor
    // sempre busque dados frescos do AEM. Em staging/prod, usa revalidate + tags
    // para cache com invalidação on-demand.
    const cacheOptions = AEM_ENV === "local" ? {
        cache: "no-store"
    } : {
        next: {
            revalidate: DATA_CACHE_REVALIDATE,
            tags: [
                `page:${cleanPath}`
            ]
        }
    };
    let response;
    try {
        response = await fetch(url, {
            headers: {
                Authorization: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAuthHeader"])(),
                Accept: "application/json"
            },
            ...cacheOptions
        });
    } catch (err) {
        throw new Error(`AEM fetch failed for path "${cleanPath}": ${err instanceof Error ? err.message : String(err)}`);
    }
    if (response.status === 404) {
        return null;
    }
    if (response.status === 401 || response.status === 403) {
        throw new Error(`AEM authentication failed (${response.status}) for path "${cleanPath}". Check auth configuration (Basic Auth or IMS).`);
    }
    if (response.status >= 500) {
        throw new Error(`unexpected status ${response.status}`);
    }
    if (!response.ok) {
        // Erros 4xx (400, 410, etc.) — tratamos como "não encontrado"
        // para permitir que o fallback /index seja tentado ou que o fluxo continue.
        return null;
    }
    const raw = await response.json();
    return mapRawJcrToPortalPage(raw, `${AEM_CONTENT_PREFIX}/${cleanPath}`);
}
// ─── JCR → PortalPage ────────────────────────────────────────────────────────
// Substitui o trabalho que o Sling Model Java faria no ToStudy:
// transforma o JSON bruto do JCR no contrato PortalPage.
function mapRawJcrToPortalPage(raw, pagePath) {
    const content = raw["jcr:content"];
    if (!content) return null;
    // Seções: nós filhos de jcr:content/root.
    // O template do UE (component-definition) grava sectionType, version e
    // componentGroup em cada nó — mesmos campos que o Sling Model exporia.
    const root = content.root ?? {};
    const sections = Object.entries(root).filter(([key, value])=>!key.startsWith("jcr:") && typeof value === "object" && value !== null).map(([nodeName, value])=>{
        const node = value;
        const resourceType = node["sling:resourceType"] ?? "";
        const type = node.sectionType ?? resourceType.split("/").pop() ?? nodeName;
        const data = Object.fromEntries(Object.entries(node).filter(([k])=>!k.startsWith("jcr:") && !k.startsWith("sling:")));
        return {
            id: `${pagePath}/jcr:content/root/${nodeName}`,
            type,
            version: node.version ?? "v1",
            data
        };
    }).filter((section)=>Boolean(section.type));
    const componentGroupsRaw = content.componentGroups;
    const componentGroups = Array.isArray(componentGroupsRaw) ? componentGroupsRaw : typeof componentGroupsRaw === "string" ? [
        componentGroupsRaw
    ] : [
        "html/_shared"
    ];
    return {
        path: pagePath,
        title: content["jcr:title"] ?? "",
        pageTitle: content.pageTitle,
        description: content.description,
        favicon: content.favicon,
        componentGroups,
        sections,
        metaTitle: content.metaTitle,
        metaDescription: content.metaDescription,
        metaKeywords: content.metaKeywords,
        canonicalUrl: content.canonicalUrl,
        ogTitle: content.ogTitle,
        ogDescription: content.ogDescription,
        ogImage: content.ogImage,
        ogType: content.ogType,
        pageLayout: content.pageLayout,
        segment: content.segment,
        ueEnabled: AEM_ENV !== "prod",
        ":type": content["sling:resourceType"] ?? ""
    };
}
}),
"[project]/src/server/cms/providers/aem/assets.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildAssetUrl",
    ()=>buildAssetUrl
]);
/**
 * Constrói a URL pública para um asset do AEM DAM.
 *
 * - URL absoluta (https://...) → retorna como está
 * - Path local (/assets/...)    → retorna como está
 * - Path DAM (/content/dam/...):
 *     • Produção → URL direta no DAM (DAM_BASE_URL + path)
 *     • Dev/local → proxy via /api/content?path={encoded}
 */ const AEM_ENV = ("TURBOPACK compile-time value", "local");
const DAM_BASE_URL = process.env.DAM_BASE_URL ?? "";
const isProduction = AEM_ENV === "production";
function buildAssetUrl(damPath) {
    if (!damPath) return "";
    // URL absoluta: retorna sem alteração
    if (damPath.startsWith("http://") || damPath.startsWith("https://")) {
        return damPath;
    }
    // Path DAM interno
    if (damPath.startsWith("/content/dam/")) {
        // Produção: URL direta no DAM (assets já publicados, sem autenticação)
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
        // Dev/local: proxy com autenticação para AEM Author
        return `/api/content?path=${encodeURIComponent(damPath)}`;
    }
    // Path local (ex: /assets/logo.svg): retorna como está
    return damPath;
}
}),
"[project]/src/server/cms/aem-adapter.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * AEM Adapter
 *
 * Implementa a interface CMSAdapter para se comunicar com o Adobe Experience Manager.
 * Encapsula toda a lógica específica do AEM, incluindo chamadas de API, mapeamento de dados e construção de URLs de ativos.
 *
 * Este módulo é o único ponto de contato entre o código do portal e o AEM, garantindo que o restante do código permaneça agnóstico em relação ao CMS.
 *
 */ __turbopack_context__.s([
    "aemAdapter",
    ()=>aemAdapter
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$assets$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/assets.ts [app-rsc] (ecmascript)");
;
;
;
/**
 * Mapeia os dados brutos da página AEM (PortalPage) para o NormalizedPage agnóstico ao CMS.
 *
 * Este é o ÚNICO lugar onde a estrutura específica do AEM é traduzida.
 * Atualmente, é quase um repasse — remove apenas o campo ":type" específico do Sling.
 */ function mapAEMToNormalizedPage(raw) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { ":type": _slingType, ueEnabled, ueUrl, ...page } = raw;
    return {
        ...page,
        editor: {
            enabled: ueEnabled ?? false,
            serviceUrl: ueUrl
        },
        editorContentPath: `${page.path}/jcr:content`,
        editorContainerPath: `${page.path}/jcr:content/root`
    };
}
const aemAdapter = {
    async getPage (path) {
        const raw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fetchPage"])(path);
        return raw ? mapAEMToNormalizedPage(raw) : null;
    },
    async getRedirect () {
        // Portal sem integração com redirects legados — sempre sem redirect.
        return null;
    },
    buildAssetUrl (assetRef) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$assets$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildAssetUrl"])(assetRef);
    },
    async getAuthHeaders () {
        return {
            Authorization: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAuthHeader"])()
        };
    }
};
}),
"[project]/src/server/cms/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildAssetUrl",
    ()=>buildAssetUrl,
    "getAuthHeaders",
    ()=>getAuthHeaders,
    "getPage",
    ()=>getPage,
    "getRedirect",
    ()=>getRedirect
]);
/**
 * CMS Abstraction Layer
 *
 * Fornece uma interface unificada para acessar dados de página, assets e
 * funcionalidades de editor visual, independentemente do CMS backend.
 *
 * O adaptador CMS ativo é selecionado via variável de ambiente CMS_PROVIDER
 * e registrado na função getAdapter(). O resultado é exposto através das
 * funções exportadas abaixo, que devem ser usadas por todo o código que
 * precisa interagir com o CMS.
 *
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-rsc] (ecmascript)");
// ─── Editor abstraction re-exports ───────────────────────────────────────────
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/props.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$aem$2d$adapter$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/aem-adapter.ts [app-rsc] (ecmascript)");
;
;
;
// ─── Adapter selection ───────────────────────────────────────────────────────
// CMS_PROVIDER env var seleciona o adaptador de conteúdo na inicialização.
// Default: "aem" (o único adaptador hoje). Quando um novo CMS for adicionado,
// registre seu adaptador aqui atrás de um novo case.
function getAdapter() {
    const provider = process.env.CMS_PROVIDER ?? "aem";
    switch(provider){
        case "aem":
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$aem$2d$adapter$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["aemAdapter"];
        default:
            throw new Error(`[content] Unknown CMS_PROVIDER: "${provider}". ` + `Valid values: "aem".`);
    }
}
const adapter = getAdapter();
const getPage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cache"])(async (path)=>{
    return adapter.getPage(path);
});
async function getRedirect(pathname) {
    return adapter.getRedirect(pathname);
}
function buildAssetUrl(assetRef) {
    return adapter.buildAssetUrl(assetRef);
}
async function getAuthHeaders() {
    return adapter.getAuthHeaders();
}
}),
"[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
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
const load = ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-rsc] (ecmascript, async loader)");
}),
"[project]/src/common/generated/registry/html-shared.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// ============================================================
// AUTO-GENERATED — não edite manualmente.
// Execute: npm run generate:registries
// ============================================================
__turbopack_context__.s([
    "htmlSharedEntries",
    ()=>htmlSharedEntries
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-rsc] (ecmascript)");
;
const htmlSharedEntries = [
    [
        "html/_shared/hero@v1",
        {
            definition: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"],
            load: ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-rsc] (ecmascript, async loader)"),
            loadMapper: ()=>__turbopack_context__.A("[project]/src/frontend/components/html/common/sections/Hero/v1/mapper.ts [app-rsc] (ecmascript, async loader)")
        }
    ]
];
}),
"[project]/src/common/generated/registry/index.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/generated/registry/html-shared.ts [app-rsc] (ecmascript)");
;
const componentRegistry = new Map([
    ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["htmlSharedEntries"]
]);
const groupIndex = new Map([
    [
        "html/_shared",
        new Set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$html$2d$shared$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["htmlSharedEntries"].map(([k])=>k))
    ]
]);
}),
"[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ComponentErrorBoundary",
    ()=>ComponentErrorBoundary
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const ComponentErrorBoundary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call ComponentErrorBoundary() from the server but ComponentErrorBoundary is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/frontend/utils/ComponentErrorBoundary.tsx <module evaluation>", "ComponentErrorBoundary");
}),
"[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ComponentErrorBoundary",
    ()=>ComponentErrorBoundary
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const ComponentErrorBoundary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call ComponentErrorBoundary() from the server but ComponentErrorBoundary is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/frontend/utils/ComponentErrorBoundary.tsx", "ComponentErrorBoundary");
}),
"[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$utils$2f$ComponentErrorBoundary$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$utils$2f$ComponentErrorBoundary$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$utils$2f$ComponentErrorBoundary$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/src/server/components/resolver.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "resolveComponent",
    ()=>resolveComponent,
    "resolveGroupForSection",
    ()=>resolveGroupForSection
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * Component Resolver
 *
 * Responsável por resolver e renderizar componentes React dinamicamente
 * com base em chaves qualificadas (group/name@version) usando o
 * componentRegistry.
 *
 * Este módulo é usado por page.tsx para renderizar seções dinâmicas e
 * também pode ser utilizado por outros componentes que precisem de
 * resolução dinâmica.
 *
 * Fluxo de resolução:
 *   1. Constrói a chave qualificada "group/name@version"
 *   2. Busca no componentRegistry (lookup O(1))
 *   3. Carrega componente + mapper em paralelo
 *   4. Renderiza com ErrorBoundary + Suspense
 *
 * Validações adicionais (apenas em desenvolvimento):
 *   - Verifica se o Design System está habilitado e na versão correta, se o componente exigir.
 *
 * @see componentRegistry para detalhes sobre a estrutura de registro e definição de componentes.
 * @see ComponentErrorBoundary para tratamento de erros na renderização dos componentes.
 * @see docs/COMPONENT_RESOLVER.md para documentação completa e exemplos de uso.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/generated/registry/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$utils$2f$ComponentErrorBoundary$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-rsc] (ecmascript)");
;
;
;
;
/**
 * Compara duas versões semver simples (major.minor.patch).
 * Retorna true se `actual` >= `required`.
 */ function isSemverSatisfied(actual, required) {
    const parse = (v)=>v.split(".").map((n)=>parseInt(n, 10) || 0);
    const [aMaj, aMin, aPat] = parse(actual);
    const [rMaj, rMin, rPat] = parse(required);
    if (aMaj !== rMaj) return aMaj > rMaj;
    if (aMin !== rMin) return aMin > rMin;
    return aPat >= rPat;
}
async function resolveComponent(input) {
    const { group, name, version, data, context } = input;
    const ver = version ?? "v1";
    const qualifiedKey = `${group}/${name}@${ver}`;
    const entry = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"].get(qualifiedKey);
    if (!entry) {
        console.warn(`[component-resolver] Component not found: ${qualifiedKey}`);
        if ("TURBOPACK compile-time truthy", 1) {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    border: "2px dashed #e74c3c",
                    borderRadius: "8px",
                    padding: "16px",
                    margin: "8px 0",
                    background: "#fdf2f2",
                    color: "#c0392b",
                    fontFamily: "monospace",
                    fontSize: "13px"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: "Componente não encontrado"
                    }, void 0, false, {
                        fileName: "[project]/src/server/components/resolver.tsx",
                        lineNumber: 92,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/src/server/components/resolver.tsx",
                        lineNumber: 93,
                        columnNumber: 11
                    }, this),
                    "Chave: ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                        children: qualifiedKey
                    }, void 0, false, {
                        fileName: "[project]/src/server/components/resolver.tsx",
                        lineNumber: 94,
                        columnNumber: 18
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/server/components/resolver.tsx",
                lineNumber: 80,
                columnNumber: 9
            }, this);
        }
        //TURBOPACK unreachable
        ;
    }
    // ── DS version guard (dev only) ─────────────────────────────────────────
    if (("TURBOPACK compile-time value", "development") !== "production" && entry.definition?.minDsVersion) {
        const requiredDsVersion = entry.definition.minDsVersion;
        // Derive effective mode (backward compat with useDesignSystem boolean)
        const effectiveDsMode = context?.dsMode ?? (context?.useDesignSystem ? "full" : "none");
        if (effectiveDsMode === "none") {
            console.warn(`[DS] Componente "${name}" requer Design System v${requiredDsVersion} (CSS + JS), ` + `mas o DS está desabilitado nesta página (dsMode: "none"). ` + `Defina "Design System" como "Completo (CSS + JS)" nas propriedades da página no AEM.`);
        } else if (effectiveDsMode === "tokens-only") {
            console.warn(`[DS] Componente "${name}" requer Design System v${requiredDsVersion} (CSS + JS), ` + `mas a página está configurada como "Somente Tokens (CSS)" (dsMode: "tokens-only"). ` + `Altere para "Completo (CSS + JS)" nas propriedades da página no AEM.`);
        } else if (context?.dsVersion && !isSemverSatisfied(context.dsVersion, requiredDsVersion)) {
            console.warn(`[DS] Componente "${name}" requer DS v${requiredDsVersion}+, ` + `mas a página está carregando v${context.dsVersion}. ` + `Atualize o campo "Versão do DS" no AEM para v${requiredDsVersion} ou superior.`);
        }
    }
    try {
        // Carrega componente e mapper em paralelo quando ambos existem
        const [mod, mapperMod] = await Promise.all([
            entry.load(),
            entry.loadMapper ? entry.loadMapper() : Promise.resolve(null)
        ]);
        const Component = mod.default;
        // Aplica o mapper se existir, senão usa os dados diretamente
        const mappedData = mapperMod ? mapperMod.default(data) : data;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Suspense"], {
            fallback: null,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$utils$2f$ComponentErrorBoundary$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ComponentErrorBoundary"], {
                componentName: qualifiedKey,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Component, {
                    ...mappedData
                }, void 0, false, {
                    fileName: "[project]/src/server/components/resolver.tsx",
                    lineNumber: 147,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/server/components/resolver.tsx",
                lineNumber: 146,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/server/components/resolver.tsx",
            lineNumber: 145,
            columnNumber: 7
        }, this);
    } catch (err) {
        console.warn(`[component-resolver] Failed to load component "${qualifiedKey}":`, err);
        return null;
    }
}
function resolveGroupForSection(type, version, pageGroups) {
    const ver = version ?? "v1";
    for (const group of pageGroups){
        const key = `${group}/${type}@${ver}`;
        if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"].has(key)) {
            return group;
        }
    }
    return undefined;
}
}),
"[project]/src/common/sites/auto-registry.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/generated/registry/index.ts [app-rsc] (ecmascript)");
;
function getAllComponents() {
    return [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"].values()
    ].map((entry)=>entry.definition);
}
function getSingletonTypes() {
    const singletons = new Set();
    for (const entry of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$generated$2f$registry$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["componentRegistry"].values()){
        if (entry.definition.singleton) {
            singletons.add(entry.definition.name);
        }
    }
    return singletons;
}
}),
"[project]/src/frontend/layouts/default/DefaultLayout.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DefaultLayout",
    ()=>DefaultLayout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * DefaultLayout — estrutura padrão de página do portal.
 *
 * Responsável pelo HTML estrutural de uma página: wrapper com atributos do
 * editor visual e `<main>` com `data-layout` e `data-segment`.
 *
 * Para criar um layout diferente, crie uma nova pasta em `src/frontend/layouts/`
 * com o mesmo contrato (LayoutProps) e registre em `src/frontend/layouts/index.ts`.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/server/cms/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/props.ts [app-rsc] (ecmascript)");
;
;
function DefaultLayout({ page, children }) {
    const segment = page.segment ?? "classic";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
            resource: page.editorContentPath,
            type: "component",
            model: "page-meta",
            label: "Propriedades da Página"
        }),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: `brad-theme-${segment}`,
            style: {
                position: "relative"
            },
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getEditorProps"])({
                resource: page.editorContainerPath,
                type: "container",
                label: "Seções da Página",
                filter: "page-sections"
            }),
            "data-layout": page.pageLayout ?? "default",
            "data-segment": segment,
            children: [
                children,
                (!children || Array.isArray(children) && children.filter(Boolean).length === 0) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        padding: "2rem",
                        textAlign: "center",
                        color: "#666",
                        background: "#f5f5f5",
                        margin: "1rem"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            style: {
                                margin: 0
                            },
                            children: page.title || "Página sem título"
                        }, void 0, false, {
                            fileName: "[project]/src/frontend/layouts/default/DefaultLayout.tsx",
                            lineNumber: 41,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            style: {
                                marginTop: "0.5rem"
                            },
                            children: "Esta página ainda não tem componentes. Adicione seções no AEM Editor."
                        }, void 0, false, {
                            fileName: "[project]/src/frontend/layouts/default/DefaultLayout.tsx",
                            lineNumber: 42,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/frontend/layouts/default/DefaultLayout.tsx",
                    lineNumber: 40,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/frontend/layouts/default/DefaultLayout.tsx",
            lineNumber: 26,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/frontend/layouts/default/DefaultLayout.tsx",
        lineNumber: 18,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/frontend/layouts/index.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "layouts",
    ()=>layouts
]);
/**
 * Registry de layouts de página.
 *
 * Cada chave corresponde ao valor de `NormalizedPage.pageLayout` vindo do CMS.
 * O layout "default" é usado como fallback quando o CMS não especifica um layout
 * ou especifica um que não está registrado aqui.
 *
 * ─── Como adicionar um novo layout ────────────────────────────────────────────
 * 1. Crie a pasta `src/frontend/layouts/<nome>/`
 * 2. Implemente o componente com a interface `LayoutProps` (ver types.ts)
 * 3. Registre aqui:
 *      import { MeuLayout } from "./<nome>/MeuLayout";
 *      export const layouts: Record<string, LayoutComponent> = {
 *        ...
 *        "<nome>": MeuLayout,
 *      };
 * ──────────────────────────────────────────────────────────────────────────────
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$layouts$2f$default$2f$DefaultLayout$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/layouts/default/DefaultLayout.tsx [app-rsc] (ecmascript)");
;
const layouts = {
    default: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$layouts$2f$default$2f$DefaultLayout$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DefaultLayout"]
};
}),
"[project]/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SlugPage,
    "generateMetadata",
    ()=>generateMetadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
/**
 * Rota catch-all para renderização de páginas CMS via SSR.
 *
 * O caminho da página é construído a partir dos segmentos de rota.
 * Ex: /html/corporate/home → slug = ["html", "corporate", "home"] → contentPath = "html/corporate/home"
 *
 * O conteúdo da página é buscado via CMSAdapter configurado (ex: AEM adapter).
 * Se a página não for encontrada, renderiza o componente notFound() do Next.js.
 *
 * Para páginas encontradas:
 * - Resolve os componentes das seções via ComponentResolver
 * - Renderiza a página dentro do PageShell
 * - Injeta scripts inline para o editor visual (component-definition e filter)
 *
 * O editor visual é habilitado via EditorPlugin, que é verificado dinamicamente.
 * Se habilitado, as definições de componentes e filtros são injetados como JSON
 * em scripts com tipos MIME específicos, consumidos pelo editor no frontend.
 *
 * Metadata (title, description, og:image, etc.) é gerada dinamicamente a partir
 * dos campos da página, com fallback para title e descrição padrão.
 *
 * O conteúdo é renderizado com base no layout definido na página (ex: "default",
 * "full-width", etc.) e no segmento (ex: "classic", "private", etc.) para
 * permitir variações de estilo via CSS.
 *
 * Validações adicionais:
 * - Se o middleware sinalizar que a rota é malformada (ex: path traversal), renderiza 404 imediatamente.
 * - Se um componente de seção não puder ser resolvido, renderiza a seção como vazia e loga um warning (sem quebrar a página).
 *
 * Fluxo geral de requisição (veja também src/server/proxy.ts):
 *  1. Verificar redirecionamento configurado no CMS → redirect 301
 *  2. Path malformado? → 404 imediato
 *  3. Buscar página no CMS via CMSAdapter.getPage(path)
 *  4. Página não encontrada? → notFound() (404)
 *  5. Resolver componentes das seções via ComponentResolver
 *  6. Renderizar página dentro de PageShell, injetando scripts do editor se habilitado
 *
 * O proxy (src/server/proxy.ts) é responsável por classificar as requisições e
 * direcionar para esta rota catch-all ou para outros middlewares.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/server/cms/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$components$2f$resolver$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/components/resolver.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/common/sites/auto-registry.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$layouts$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/layouts/index.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
/**
 * Constrói o path de conteúdo a partir dos segmentos de rota.
 * Ex: ["html", "corporate", "home"] → "html/corporate/home"
 */ function buildContentPath(slug) {
    return slug.join("/");
}
async function generateMetadata({ params }) {
    const { slug } = await params;
    const path = buildContentPath(slug);
    let page;
    try {
        page = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getPage"])(path);
    } catch (error) {
        console.warn(`[slug/metadata] Falha ao buscar página "${path}" no CMS:`, error instanceof Error ? error.message : error);
        return {
            title: "Página não encontrada"
        };
    }
    if (!page) {
        return {
            title: "Página não encontrada"
        };
    }
    const title = page.metaTitle ?? page.pageTitle ?? page.title;
    const description = page.metaDescription ?? page.description;
    const ogImage = page.ogImage ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["buildAssetUrl"])(page.ogImage) : undefined;
    return {
        title,
        description,
        keywords: page.metaKeywords,
        alternates: page.canonicalUrl ? {
            canonical: page.canonicalUrl
        } : undefined,
        openGraph: {
            title: page.ogTitle ?? title,
            description: page.ogDescription ?? description,
            type: page.ogType ?? "website",
            images: ogImage ? [
                ogImage
            ] : undefined
        },
        icons: page.favicon ? {
            icon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["buildAssetUrl"])(page.favicon)
        } : undefined
    };
}
async function SlugPage({ params }) {
    const { slug } = await params;
    const path = buildContentPath(slug);
    let page;
    try {
        page = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getPage"])(path);
    } catch (error) {
        console.warn(`[slug/page] Falha ao buscar página "${path}" no CMS:`, error instanceof Error ? error.message : error);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
    }
    if (!page) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
    }
    // 3. Resolve os componentes por seção em paralelo
    const componentGroups = page.componentGroups ?? [];
    // Singleton component types — only the first occurrence is rendered.
    // Construído automaticamente a partir de definition.singleton nos componentes.
    const SINGLETON_TYPES = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$common$2f$sites$2f$auto$2d$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSingletonTypes"])();
    const seenSingletons = new Set();
    const uniqueSections = (page.sections ?? []).filter((section)=>{
        if (SINGLETON_TYPES.has(section.type)) {
            if (seenSingletons.has(section.type)) return false;
            seenSingletons.add(section.type);
        }
        return true;
    });
    const sectionResults = await Promise.allSettled(uniqueSections.map(async (section)=>{
        const explicitGroup = typeof section.data?.componentGroup === "string" ? section.data.componentGroup : undefined;
        const group = explicitGroup ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$components$2f$resolver$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveGroupForSection"])(section.type, section.version, componentGroups);
        if (!group) {
            if ("TURBOPACK compile-time truthy", 1) {
                console.warn(`[slug/page] Grupo não encontrado para "${section.type}@${section.version ?? "v1"}" (path: ${path})`);
            }
            return {
                id: section.id,
                element: null
            };
        }
        const props = {
            ...section.data,
            _path: section.id
        };
        const element = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$components$2f$resolver$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveComponent"])({
            group,
            name: section.type,
            version: section.version,
            data: props,
            context: {
                dsVersion: page.dsVersion ?? "1.33.6",
                useDesignSystem: page.useDesignSystem,
                dsMode: page.dsMode
            }
        });
        return {
            id: section.id,
            element
        };
    }));
    const sectionElements = sectionResults.map((result, i)=>{
        if (result.status === "fulfilled") return result.value;
        console.warn(`[slug/page] Falha inesperada ao resolver seção "${uniqueSections[i].type}" (path: ${path}):`, result.reason);
        return {
            id: uniqueSections[i].id,
            element: null
        };
    });
    // Editor inline scripts — gated behind EditorPlugin.isEnabled().
    // component-definition and filter are inline (filtered per page) so the
    // picker only shows the components allowed for this page.
    // model+json is loaded via a global endpoint (layout.tsx).
    const { editorPlugin } = await __turbopack_context__.A("[project]/src/server/editor/index.ts [app-rsc] (ecmascript, async loader)");
    const editorEnabled = editorPlugin.isEnabled();
    let editorComponentDef = null;
    let editorFilter = null;
    if (editorEnabled) {
        editorComponentDef = editorPlugin.getFullComponentDefinitions(componentGroups);
        editorFilter = editorPlugin.getFilterForGroups(componentGroups);
    }
    const Layout = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$layouts$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["layouts"][page.pageLayout ?? "default"] ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$layouts$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["layouts"]["default"];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            editorEnabled && editorComponentDef ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
                type: "application/vnd.adobe.aue.component+json",
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify(editorComponentDef)
                }
            }, void 0, false, {
                fileName: "[project]/src/app/[...slug]/page.tsx",
                lineNumber: 213,
                columnNumber: 9
            }, this) : null,
            editorEnabled && editorFilter ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
                type: "application/vnd.adobe.aue.filter+json",
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify(editorFilter)
                }
            }, void 0, false, {
                fileName: "[project]/src/app/[...slug]/page.tsx",
                lineNumber: 221,
                columnNumber: 9
            }, this) : null,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Layout, {
                page: page,
                children: sectionElements.map(({ id, element })=>element ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].Fragment, {
                        children: element
                    }, id, false, {
                        fileName: "[project]/src/app/[...slug]/page.tsx",
                        lineNumber: 230,
                        columnNumber: 21
                    }, this) : null)
            }, void 0, false, {
                fileName: "[project]/src/app/[...slug]/page.tsx",
                lineNumber: 228,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
}),
"[project]/src/app/[...slug]/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/[...slug]/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a7b72573._.js.map