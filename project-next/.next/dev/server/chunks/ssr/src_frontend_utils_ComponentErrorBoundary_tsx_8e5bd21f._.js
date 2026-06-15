module.exports = [
"[project]/src/frontend/utils/ComponentErrorBoundary.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ComponentErrorBoundary",
    ()=>ComponentErrorBoundary
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
"use client";
;
class ComponentErrorBoundary extends __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].Component {
    constructor(props){
        super(props);
        this.state = {
            hasError: false
        };
    }
    static getDerivedStateFromError() {
        return {
            hasError: true
        };
    }
    componentDidCatch(error, info) {
        console.error(`[ComponentErrorBoundary] Componente "${this.props.componentName}" lançou um erro e foi removido da página.\n`, error, "\nComponent stack:", info.componentStack);
    // Integração com monitoring (ex: Sentry, Datadog):
    // captureException(error, { extra: { componentName: this.props.componentName, componentStack: info.componentStack } });
    }
    render() {
        if (this.state.hasError) {
            return null;
        }
        return this.props.children;
    }
}
}),
];

//# sourceMappingURL=src_frontend_utils_ComponentErrorBoundary_tsx_8e5bd21f._.js.map