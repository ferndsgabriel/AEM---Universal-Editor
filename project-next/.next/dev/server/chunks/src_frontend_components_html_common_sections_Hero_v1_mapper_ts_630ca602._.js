module.exports = [
"[project]/src/frontend/components/html/common/sections/Hero/v1/mapper.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Hero Section v1 — Mapper
 *
 * Transforma os dados brutos do AEM antes de chegar ao componente React.
 * Responsabilidades aqui:
 *   - normalização (strings vazias como fallback)
 *   - garantia de tipos (evita undefined onde o componente espera string)
 *
 * O campo `_path` é sempre passado diretamente (prop interna do resolver).
 */ __turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
const mapHeroV1 = (data)=>({
        title: data.title ?? "",
        subtitle: data.subtitle ?? "",
        image: data.image,
        // Propriedade interna — sempre repassada sem transformação
        _path: data._path
    });
const __TURBOPACK__default__export__ = mapHeroV1;
}),
];

//# sourceMappingURL=src_frontend_components_html_common_sections_Hero_v1_mapper_ts_630ca602._.js.map