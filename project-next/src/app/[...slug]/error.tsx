"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Error boundary de rota para páginas AEM ([...slug]).
 *
 * Captura erros não tratados durante a renderização da página AEM.
 * Não afeta páginas legado (rota /legacy/* é completamente separada).
 */
export default function SlugError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[slug/error] Erro na renderização da página AEM:", error);
  }, [error]);

  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        padding: "2rem",
        fontFamily: "sans-serif",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
        Algo deu errado ao carregar esta página.
      </h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Estamos trabalhando para resolver o problema.
      </p>
      <button
        onClick={reset}
        style={{
          padding: "0.75rem 1.5rem",
          backgroundColor: "#cc0000",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          fontSize: "1rem",
        }}
      >
        Tentar novamente
      </button>
    </main>
  );
}
