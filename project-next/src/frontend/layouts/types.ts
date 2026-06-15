import type React from "react";
import type { NormalizedPage } from "@/common/types/page";

/**
 * Props recebidas por qualquer componente de layout.
 *
 * `children` são as seções já resolvidas pelo ComponentResolver.
 */
export interface LayoutProps {
  page: NormalizedPage;
  children: React.ReactNode;
}

/** Tipo de um componente de layout registrável. */
export type LayoutComponent = React.ComponentType<LayoutProps>;
