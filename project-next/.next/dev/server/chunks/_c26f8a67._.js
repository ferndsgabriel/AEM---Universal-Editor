module.exports = [
"[project]/src/server/editor/props.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/server/cms/providers/aem/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/server/cms/providers/aem/client.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/auth.ts [app-route] (ecmascript)");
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
                Authorization: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthHeader"])(),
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
"[project]/src/server/cms/providers/aem/assets.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/server/cms/aem-adapter.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$assets$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/providers/aem/assets.ts [app-route] (ecmascript)");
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
        const raw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fetchPage"])(path);
        return raw ? mapAEMToNormalizedPage(raw) : null;
    },
    async getRedirect () {
        // Portal sem integração com redirects legados — sempre sem redirect.
        return null;
    },
    buildAssetUrl (assetRef) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$assets$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildAssetUrl"])(assetRef);
    },
    async getAuthHeaders () {
        return {
            Authorization: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$providers$2f$aem$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthHeader"])()
        };
    }
};
}),
"[project]/src/server/cms/index.ts [app-route] (ecmascript) <locals>", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-route] (ecmascript)");
// ─── Editor abstraction re-exports ───────────────────────────────────────────
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/props.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$aem$2d$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/cms/aem-adapter.ts [app-route] (ecmascript)");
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
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$aem$2d$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["aemAdapter"];
        default:
            throw new Error(`[content] Unknown CMS_PROVIDER: "${provider}". ` + `Valid values: "aem".`);
    }
}
const adapter = getAdapter();
const getPage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cache"])(async (path)=>{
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
"[project]/src/frontend/components/html/common/sections/Hero/v1/Hero.tsx [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Hero
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-route] (ecmascript)");
/**
 * Hero Section — v1
 *
 * Seção hero com título, subtítulo e imagem de fundo.
 * Instrumentada para o Universal Editor via atributos data-aue-*.
 *
 * CF Model: /conf/portal-banco-bradesco/settings/dam/cfm/models/herosection
 * Campos: title (string), subtitle (string), image (content reference)
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/server/cms/index.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/editor/props.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/frontend/components/html/common/sections/Hero/v1/definition.ts [app-route] (ecmascript)");
;
;
;
function Hero({ title, subtitle, image, _path }) {
    const imageUrl = image ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$cms$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["buildAssetUrl"])(image) : undefined;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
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
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEditorProps"])({
            resource: _path,
            type: "component",
            model: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$frontend$2f$components$2f$html$2f$common$2f$sections$2f$Hero$2f$v1$2f$definition$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MODEL_ID"],
            label: "Hero v1"
        }),
        children: [
            imageUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "hero__content",
                style: {
                    position: "relative",
                    zIndex: 1,
                    textAlign: "center",
                    maxWidth: "800px"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "hero__title",
                        style: {
                            fontSize: "2.5rem",
                            marginBottom: "1rem"
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEditorProps"])({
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
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "hero__subtitle",
                        style: {
                            fontSize: "1.25rem",
                            opacity: 0.9
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEditorProps"])({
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
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            marginTop: "1.5rem"
                        },
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$editor$2f$props$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEditorProps"])({
                            prop: "image",
                            type: "media",
                            label: "Imagem de fundo"
                        }),
                        children: !imageUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-route] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-route] (ecmascript)").vendored['react-rsc'].ReactJsxDevRuntime; //# sourceMappingURL=react-jsx-dev-runtime.js.map
}),
];

//# sourceMappingURL=_c26f8a67._.js.map