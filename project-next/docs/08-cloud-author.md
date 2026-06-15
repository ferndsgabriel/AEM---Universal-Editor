# 08 — Migrando para AEM na nuvem (AEMaaCS)

## O que muda ao sair do local para a nuvem

No ambiente local, o portal usa:
- AEM Author rodando em `http://localhost:4502`
- Autenticação via Basic Auth (`admin:admin`)
- UE Service rodando em `https://localhost:8001`

Na nuvem (AEMaaCS), você precisa usar:
- AEM Author na URL da Adobe Cloud (`https://author-pXXXXX-eYYYYY.adobeaemcloud.com`)
- Autenticação via IMS (Adobe Identity Management System) — Bearer token
- UE Service da Adobe Cloud (sem serviço local)

---

## Passo a passo

### 1. Atualizar as variáveis de ambiente

Crie um arquivo `.env.production` (ou configure no servidor de deploy):

```env
# AEM Author na nuvem
AEM_HOST=https://author-pXXXXX-eYYYYY.adobeaemcloud.com

# AEM Publish (assets servidos pelo Publish, não pelo Author)
NEXT_PUBLIC_AEM_HOST=https://publish-pXXXXX-eYYYYY.adobeaemcloud.com

# Ambiente — desabilita o UE em produção
NEXT_PUBLIC_AEM_ENV=staging   # use "prod" para desabilitar completamente o UE

# Credenciais IMS — substitui Basic Auth
AEM_IMS_CLIENT_ID=seu-client-id
AEM_IMS_CLIENT_SECRET=seu-client-secret
AEM_IMS_ORG_ID=seu-org-id@AdobeOrg
AEM_IMS_SCOPE=AdobeID,openid,aem.sites.content

# Remova ou comente — o UE usará o serviço da cloud
# NEXT_PUBLIC_UE_SERVICE=https://localhost:8001
```

---

### 2. Trocar a autenticação de Basic Auth para IMS

Abra `src/server/cms/providers/aem/auth.ts` e substitua a geração do header:

**Antes (Basic Auth — local):**
```ts
export async function getAuthHeader(): Promise<string> {
  const user = process.env.AEM_AUTH_USER ?? "admin";
  const pass = process.env.AEM_AUTH_PASS ?? "admin";
  return `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;
}
```

**Depois (IMS — nuvem):**
```ts
export async function getAuthHeader(): Promise<string> {
  // Em local, mantém Basic Auth
  if (process.env.NEXT_PUBLIC_AEM_ENV === "local") {
    const user = process.env.AEM_AUTH_USER ?? "admin";
    const pass = process.env.AEM_AUTH_PASS ?? "admin";
    return `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;
  }

  // Em staging/produção, usa IMS token
  return fetchImsToken();
}

async function fetchImsToken(): Promise<string> {
  const response = await fetch("https://ims-na1.adobelogin.com/ims/token/v3", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type:    "client_credentials",
      client_id:     process.env.AEM_IMS_CLIENT_ID!,
      client_secret: process.env.AEM_IMS_CLIENT_SECRET!,
      scope:         process.env.AEM_IMS_SCOPE ?? "AdobeID,openid,aem.sites.content",
    }),
    // Token válido por 24h — cache para não chamar a cada requisição
    next: { revalidate: 82800 },
  });

  if (!response.ok) {
    throw new Error(`IMS token fetch failed: ${response.status}`);
  }

  const data = await response.json() as { access_token: string };
  return `Bearer ${data.access_token}`;
}
```

---

### 3. Remover o UE Service local (`NEXT_PUBLIC_UE_SERVICE`)

Em `src/app/layout.tsx`, a meta tag de serviço UE é injetada condicionalmente:

```tsx
{process.env.NEXT_PUBLIC_UE_SERVICE && (
  <meta
    name="urn:adobe:aue:config:service"
    content={process.env.NEXT_PUBLIC_UE_SERVICE}
  />
)}
```

Quando `NEXT_PUBLIC_UE_SERVICE` está vazio/ausente, a meta tag **não é injetada** e o UE usa automaticamente o serviço padrão da Adobe Cloud (`https://experiencecloud.adobe.com`).

**Nenhuma alteração de código necessária** — apenas remova a variável do `.env`.

---

### 4. Atualizar `next.config.ts` com o hostname do Publish

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Local
      { protocol: 'http',  hostname: 'localhost', port: '4502' },
      // AEMaaCS Publish
      { protocol: 'https', hostname: 'publish-pXXXXX-eYYYYY.adobeaemcloud.com' },
    ],
  },
};

export default nextConfig;
```

---

### 5. Configurar o CORS no AEM Cloud

No Console de Administração do AEM Cloud (`https://author-pXXXXX-eYYYYY.adobeaemcloud.com/system/console/configMgr`):

Procure **Adobe Granite Cross-Origin Resource Sharing Policy** e configure:

```
Allowed Origins: https://seu-portal.com, https://experience.adobe.com
Allowed Methods: GET, HEAD
Allowed Headers: Content-Type, Authorization
```

---

### 6. Configurar o Universal Editor para a nuvem

No Adobe Developer Console (`https://developer.adobe.com/console`):

1. Crie um projeto
2. Adicione o serviço **Universal Editor API**
3. Configure as credenciais **OAuth Server-to-Server**
4. Use o `Client ID` e `Client Secret` nas variáveis `AEM_IMS_CLIENT_ID` / `AEM_IMS_CLIENT_SECRET`

No AEM Cloud, configure a política de acesso ao UE em:
`Tools → Security → Universal Editor → Configuration`

---

### 7. Desabilitar o UE completamente em produção

Se quiser desabilitar o UE no ambiente de produção final:

```env
NEXT_PUBLIC_AEM_ENV=prod
```

Com isso, em `layout.tsx`, nenhum script do UE é injetado e `getEditorProps()` retorna `{}` em todos os componentes — zero overhead no HTML de produção.

---

## Resumo das mudanças

| Item | Local (atual) | Nuvem |
|---|---|---|
| `AEM_HOST` | `http://localhost:4502` | `https://author-pXXXXX-...adobeaemcloud.com` |
| `NEXT_PUBLIC_AEM_HOST` | `http://localhost:4502` | `https://publish-pXXXXX-...adobeaemcloud.com` |
| Autenticação | Basic Auth (`admin:admin`) | IMS Bearer Token |
| `NEXT_PUBLIC_UE_SERVICE` | `https://localhost:8001` | *(remover — usa cloud)* |
| `NEXT_PUBLIC_AEM_ENV` | `local` | `staging` ou `prod` |
| `next.config.ts` images | `localhost:4502` | hostname do Publish |
| TLS | `NODE_TLS_REJECT_UNAUTHORIZED=0` | *(remover do script dev)* |

---

## Checklist de migração

- [ ] Criar projeto no Adobe Developer Console com Universal Editor API
- [ ] Obter Client ID, Client Secret e Org ID
- [ ] Configurar variáveis de ambiente no servidor de deploy
- [ ] Atualizar `auth.ts` para suporte a IMS
- [ ] Atualizar `next.config.ts` com hostname do Publish
- [ ] Configurar CORS no AEM Cloud
- [ ] Remover `NEXT_PUBLIC_UE_SERVICE` do `.env` de produção
- [ ] Testar login no UE via `https://experience.adobe.com`
- [ ] Verificar que assets são servidos pelo Publish, não pelo Author
