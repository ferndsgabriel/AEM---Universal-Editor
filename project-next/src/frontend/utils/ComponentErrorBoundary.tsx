"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
  componentName: string;
}

interface State {
  hasError: boolean;
}

/**
 * Error boundary por componente.
 *
 * Captura erros de render em componentes AEM filhos, impedindo que
 * um único componente quebrado derrube a página inteira.
 *
 * Comportamento (dev e prod idênticos):
 * - Renderiza null — o componente some silenciosamente para o usuário
 * - Loga o erro completo no console do browser (visível no DevTools)
 *
 * Para integrar com um serviço de monitoring (Sentry, Datadog, etc.),
 * adicione a chamada no método componentDidCatch abaixo.
 */
export class ComponentErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error(
      `[ComponentErrorBoundary] Componente "${this.props.componentName}" lançou um erro e foi removido da página.\n`,
      error,
      "\nComponent stack:",
      info.componentStack,
    );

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
