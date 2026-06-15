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
 */

const AEM_AUTH_USER = process.env.AEM_AUTH_USER;
const AEM_AUTH_PASS = process.env.AEM_AUTH_PASS;

const AEM_IMS_CLIENT_ID = process.env.AEM_IMS_CLIENT_ID;
const AEM_IMS_CLIENT_SECRET = process.env.AEM_IMS_CLIENT_SECRET;
const AEM_IMS_SCOPES =
  process.env.AEM_IMS_SCOPES ?? "aem.folders,aem.assets.author,openid,AdobeID";
const AEM_IMS_TOKEN_ENDPOINT =
  process.env.AEM_IMS_TOKEN_ENDPOINT ??
  "https://ims-na1.adobelogin.com/ims/token/v3";

// ─── Token cache (IMS) ──────────────────────────────────────────────────────

let cachedToken: string | null = null;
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
 */
async function fetchIMSToken(): Promise<string> {
  if (!AEM_IMS_CLIENT_ID || !AEM_IMS_CLIENT_SECRET) {
    throw new Error(
      "[auth] IMS credentials missing. Set AEM_IMS_CLIENT_ID and AEM_IMS_CLIENT_SECRET.",
    );
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: AEM_IMS_CLIENT_ID,
    client_secret: AEM_IMS_CLIENT_SECRET,
    scope: AEM_IMS_SCOPES,
  });

  const response = await fetch(AEM_IMS_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `[auth] IMS token request failed (${response.status}): ${text}`,
    );
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };

  // Cache com margem de 5 minutos antes da expiração
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 300) * 1000;

  return cachedToken;
}

/**
 * Retorna um IMS access_token, reutilizando o cache quando válido.
 */
async function getIMSToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }
  return fetchIMSToken();
}

// ─── Modo de autenticação ────────────────────────────────────────────────────

type AuthMode = "ims" | "basic";

function detectAuthMode(): AuthMode {
  if (AEM_IMS_CLIENT_ID) return "ims";
  return "basic";
}

const authMode = detectAuthMode();

/**
 * Retorna o valor do header `Authorization` para chamadas ao AEM.
 *
 * - Basic Auth: `Basic base64(user:pass)`
 * - IMS:        `Bearer <access_token>` (com cache + auto-refresh)
 */
export async function getAuthHeader(): Promise<string> {
  switch (authMode) {
    case "ims": {
      const token = await getIMSToken();
      return `Bearer ${token}`;
    }
    case "basic":
    default: {
      const user = AEM_AUTH_USER ?? "admin";
      const pass = AEM_AUTH_PASS ?? "admin";
      const credentials = Buffer.from(`${user}:${pass}`).toString("base64");
      return `Basic ${credentials}`;
    }
  }
}
