/**
 * Constrói a URL pública para um asset do AEM DAM.
 *
 * - URL absoluta (https://...) → retorna como está
 * - Path local (/assets/...)    → retorna como está
 * - Path DAM (/content/dam/...):
 *     • Produção → URL direta no DAM (DAM_BASE_URL + path)
 *     • Dev/local → proxy via /api/content?path={encoded}
 */

const AEM_ENV = process.env.NEXT_PUBLIC_AEM_ENV;
const DAM_BASE_URL = process.env.DAM_BASE_URL ?? "";
const isProduction = AEM_ENV === "production";

export function buildAssetUrl(damPath: string): string {
  if (!damPath) return "";

  // URL absoluta: retorna sem alteração
  if (damPath.startsWith("http://") || damPath.startsWith("https://")) {
    return damPath;
  }

  // Path DAM interno
  if (damPath.startsWith("/content/dam/")) {
    // Produção: URL direta no DAM (assets já publicados, sem autenticação)
    if (isProduction && DAM_BASE_URL) {
      return `${DAM_BASE_URL}${damPath}`;
    }
    // Dev/local: proxy com autenticação para AEM Author
    return `/api/content?path=${encodeURIComponent(damPath)}`;
  }

  // Path local (ex: /assets/logo.svg): retorna como está
  return damPath;
}
