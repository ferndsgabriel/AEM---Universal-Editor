import type { Metadata } from "next";
import "./globals.css";
import { UniversalEditorRefresh } from "@/frontend/utils/UniversalEditorRefresh";

export const metadata: Metadata = {
    title: "Bradesco Clone",
    description: "Portal com AEM Universal Editor",
    };

    const AEM_HOST = process.env.NEXT_PUBLIC_AEM_HOST ?? "http://localhost:4502";
    const AEM_ENV = process.env.NEXT_PUBLIC_AEM_ENV ?? "local";
    // UE service local — só define se você roda o serviço UE na sua máquina.
    // Usando o UE da cloud (experience.adobe.com), deixe vazio.
    const UE_SERVICE = process.env.NEXT_PUBLIC_UE_SERVICE;

    const isLocal = AEM_ENV === "local";
    const isProduction = AEM_ENV === "production";
    const isAEM = (process.env.CMS_PROVIDER ?? "aem") === "aem";
    const isAEMAuthor = isAEM && !isProduction;

interface RootLayoutProps {
    children: React.ReactNode;
    }

    export default function RootLayout({ children }: RootLayoutProps) {
    return (
        <html lang="pt-BR" suppressHydrationWarning>
        <head>
            {isAEMAuthor && (
            <>
                {/* UE — CORS library */}
                <script
                src="https://universal-editor-service.adobe.io/cors.js"
                async
                />

                {/* UE — conexão com o AEM Author */}
                <meta
                name="urn:adobe:aue:system:aemconnection"
                content={`aem:${AEM_HOST}`}
                />

                {/* Serviço UE local — só se NEXT_PUBLIC_UE_SERVICE estiver definida */}
                {isLocal && UE_SERVICE && (
                <meta name="urn:adobe:aue:config:service" content={UE_SERVICE} />
                )}

                {/* UE — Model definitions (campos editáveis dos componentes) */}
                <script
                type="application/vnd.adobe.aue.model+json"
                src="/api/universal-editor/model-definition"
                />
            </>
            )}
        </head>
        <body>
            {children}

            {/* Universal Editor — live refresh (apenas AEM Author) */}
            {isAEMAuthor && <UniversalEditorRefresh />}
        </body>
        </html>
    );
}