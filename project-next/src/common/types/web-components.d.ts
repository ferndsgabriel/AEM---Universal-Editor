/**
 * Declarações TypeScript para Web Components do Design System Liquid
 * e outros componentes customizados usados no portal.
 *
 * React 19 usa React.JSX.IntrinsicElements em vez do namespace global JSX.
 */

import type React from "react";

/** Alias para atributos HTML genéricos de um Web Component */
type WC<Props = object> = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLElement>,
  HTMLElement
> &
  Props;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      // ─── Header/Footer ──────────────────────────────────────────────────
      "header-footer-v2": WC<{
        type?: string;
        show?: "both" | "header" | "footer" | "none";
        product?: string;
      }>;

      // ─── BIA — assistente virtual Bradesco ──────────────────────────────
      "bia-widget": WC;

      // ─── Design System Liquid ───────────────────────────────────────────

      "brad-button": WC<{
        variant?: "positive" | "negative" | "neutral";
        "button-style"?: "filled" | "outline" | "text";
        size?: "sm" | "md" | "lg";
        disabled?: boolean;
        href?: string;
        target?: string;
        type?: "button" | "submit" | "reset";
      }>;

      "brad-icon": WC<{
        name: string;
        size?: "xs" | "sm" | "md" | "lg" | "xl";
        color?: string;
      }>;

      "brad-card": WC<{
        variant?: "default" | "outlined" | "elevated";
        clickable?: boolean;
        href?: string;
      }>;

      "brad-badge": WC<{
        variant?:
          | "primary"
          | "secondary"
          | "success"
          | "warning"
          | "error"
          | "info";
        size?: "sm" | "md";
        label?: string;
      }>;

      "brad-tag": WC<{
        variant?:
          | "primary"
          | "secondary"
          | "success"
          | "warning"
          | "error"
          | "info";
        size?: "sm" | "md";
        removable?: boolean;
        label?: string;
      }>;

      "brad-spinner": WC<{
        size?: "sm" | "md" | "lg";
        variant?: "primary" | "secondary";
        label?: string;
      }>;

      "brad-alert": WC<{
        variant?: "info" | "success" | "warning" | "error";
        title?: string;
        dismissible?: boolean;
      }>;

      // ─── Accordion (estrutura real do DS Liquid) ──────────────────────────
      // Cada item do acordeão é um <brad-accordion> independente.
      // NÃO existe <brad-accordion-item> no DS.
      //
      // Estrutura correta:
      //   <brad-accordion id="unique-id">
      //     <brad-accordion-header>
      //       <brad-accordion-title>Pergunta</brad-accordion-title>
      //     </brad-accordion-header>
      //     <brad-accordion-content>Resposta</brad-accordion-content>
      //   </brad-accordion>

      "brad-accordion": WC<{
        /** Sem valor: closed. Com classe CSS 'brad-accordion--open': aberto. */
        disabled?: boolean;
        "brad-on-color"?: boolean;
        "brad-border"?:
          | "default"
          | "without-border-top"
          | "without-border-bottom"
          | "without-both";
        "brad-no-icon"?: boolean;
      }>;

      /** Área clicável do acordeão (header). Direto filho de brad-accordion. */
      "brad-accordion-header": WC;

      /** Texto do título dentro do brad-accordion-header. */
      "brad-accordion-title": WC;

      /** Ícone de expand/collapse (gerado automaticamente pelo DS). */
      "brad-accordion-icon": WC;

      /** Conteúdo expansível. Direto filho de brad-accordion. */
      "brad-accordion-content": WC;

      /** Rodapé opcional do acordeão. */
      "brad-accordion-footer": WC;

      "brad-input": WC<{
        label?: string;
        placeholder?: string;
        value?: string;
        type?: string;
        disabled?: boolean;
        readonly?: boolean;
        required?: boolean;
        error?: string;
        "helper-text"?: string;
        mask?: string;
      }>;

      "brad-select": WC<{
        label?: string;
        placeholder?: string;
        value?: string;
        disabled?: boolean;
        required?: boolean;
        error?: string;
      }>;

      "brad-checkbox": WC<{
        label?: string;
        checked?: boolean;
        disabled?: boolean;
        indeterminate?: boolean;
        value?: string;
      }>;

      "brad-radio": WC<{
        label?: string;
        checked?: boolean;
        disabled?: boolean;
        value?: string;
        name?: string;
      }>;

      "brad-toggle": WC<{
        label?: string;
        checked?: boolean;
        disabled?: boolean;
        size?: "sm" | "md";
      }>;

      "brad-chip": WC<{
        label?: string;
        selected?: boolean;
        removable?: boolean;
        disabled?: boolean;
        size?: "sm" | "md";
      }>;

      "brad-progress": WC<{
        value?: number;
        max?: number;
        variant?: "primary" | "secondary";
        size?: "sm" | "md" | "lg";
        label?: string;
      }>;

      "brad-modal": WC<{
        open?: boolean;
        title?: string;
        size?: "sm" | "md" | "lg" | "fullscreen";
        "close-on-backdrop"?: boolean;
      }>;

      "brad-tab": WC<{
        value?: string;
        variant?: "default" | "filled";
      }>;

      "brad-tab-item": WC<{
        value?: string;
        label?: string;
        disabled?: boolean;
        icon?: string;
      }>;

      "brad-tooltip": WC<{
        content?: string;
        position?: "top" | "bottom" | "left" | "right";
        trigger?: "hover" | "click";
      }>;

      "brad-pagination": WC<{
        total?: number;
        page?: number;
        "per-page"?: number;
        variant?: "default" | "simple";
      }>;

      "brad-banner": WC<{
        variant?: "info" | "success" | "warning" | "error" | "promotional";
        dismissible?: boolean;
        title?: string;
      }>;
    }
  }
}
