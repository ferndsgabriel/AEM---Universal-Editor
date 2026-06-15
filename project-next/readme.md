# Portal Banco Bradesco — Guia de Setup Local

Projeto Next.js + React integrado com AEM via **Universal Editor (UE)**. Este guia cobre tudo que é necessário para rodar do zero: AEM, archetype Maven, OSGi configs, Next.js com HTTPS e o serviço UE local.

---

## Visão Geral da Arquitetura

```
┌──────────────────────────────────────────────────────────┐
│  Browser (experience.adobe.com)                          │
│  └── Universal Editor (UE Cloud)                         │
│        │ autentica via login-token cookie                 │
│        ▼                                                  │
│  UE Service Local (https://localhost:8001)               │
│        │ proxia requisições                               │
│        ▼                                                  │
│  AEM Author (http://localhost:4502)  ◄──── Next.js       │
│  └── JCR (conteúdo das páginas)            (SSR/fetch)   │
│                                     ▲                     │
│  Next.js (https://localhost:3000) ──┘                    │
└──────────────────────────────────────────────────────────┘
```

**Princípio**: AEM guarda os **dados (JCR)**. Next.js guarda os **componentes React**. O UE é a camada de edição visual.

---

## Pré-requisitos

| Ferramenta | Versão mínima | Verificação |
|---|---|---|
| Node.js | 20 LTS | `node -v` |
| npm | 10+ | `npm -v` |
| Java JDK | 11+ | `java -version` |
| Maven | 3.8+ | `mvn -v` |
| AEM Author SDK | 6.5 ou AEMaaCS | porta `4502` |

---

## Parte 1 — AEM: Deploy do Archetype

> **Por quê?** O AEM precisa das OSGi configs (CORS, Referrer Filter, SameSite cookie) para aceitar requisições do Next.js e do Universal Editor. Sem o deploy, o AEM bloqueia tudo com 401/403.

### 1.1 — Estrutura do archetype

O projeto Maven está em `../portal-banco-bradesco/` (raiz do repositório). Ele instala no AEM:

| Módulo | O que instala |
|---|---|
| `ui.apps` | Namespace `/apps/portal-banco-bradesco/` no JCR |
| `ui.content` | Estrutura de conteúdo inicial em `/content/portal-banco-bradesco/` |
| `ui.config` | **OSGi configs** (CORS, Referrer Filter, SameSite, UE CORS) |

### 1.2 — OSGi configs incluídas (em `ui.config/`)

Todas estão em `ui.config/src/main/content/jcr_root/apps/portal-banco-bradesco/osgiconfig/config.author/`:

#### CORS (`CORSPolicyImpl~portal-banco-bradesco.cfg.json`)

Permite que o Next.js e o UE façam requests cross-origin ao AEM:

```json
{
  "alloworigin": [
    "http://localhost:3000",
    "https://localhost:3000",
    "https://experience.adobe.com",
    "https://localhost:8001"
  ],
  "allowedpaths": [
    "/content/portal-banco-bradesco/.*",
    "/content/bradesco-clone/.*",
    "/libs/granite/csrf/token.json",
    "/libs/cq/security/userinfo.json",
    "/libs/granite/core/content/login.*",
    "/bin/receive",
    "/system/sling/login.*"
  ],
  "allowedheaders": ["Origin", "Accept", "Content-Type", "Authorization", "X-Forwarded-Proto", "x-aem-.*", "CSRF-Token"],
  "allowedmethods": ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"],
  "maxage": 3600,
  "supportscredentials": true,
  "exposedheaders": ["*"]
}
```

#### SameSite Cookie — **crítico para login no UE** (`TokenAuthenticationHandler.cfg.json`)

Sem isso, o browser bloqueia o cookie `login-token` entre `experience.adobe.com` e `localhost:4502` e o login no UE falha com 401/403:

```json
{
  "token.samesite.cookie.attr": "None"
}
```

#### Referrer Filter (`ReferrerFilter.cfg.json`)

Permite que o UE grave alterações no JCR (POST/PUT do `experience.adobe.com`):

```json
{
  "allow.empty": false,
  "allow.hosts": ["localhost:3000", "localhost:8001"],
  "allow.hosts.regexp": [
    ".*\\.adobeaemcloud\\.com",
    ".*experience\\.adobe\\.com",
    ".*localhost.*"
  ],
  "filter.methods": ["POST", "PUT", "DELETE", "COPY", "MOVE"]
}
```

#### UE CORS Filter (`UECorsFilterImpl.cfg.json`)

```json
{
  "allowedOrigins": [
    "https://experience.adobe.com",
    "https://localhost:8001",
    "https://localhost:3000",
    "http://localhost:3000"
  ]
}
```

### 1.3 — Deploy no AEM

Com o AEM rodando em `http://localhost:4502`, execute na raiz do archetype:

```bash
cd ../portal-banco-bradesco
mvn clean install -PautoInstallSinglePackage
```

Aguarde `BUILD SUCCESS` (~3 minutos). As OSGi configs são aplicadas automaticamente.

**Verificar**: `http://localhost:4502/system/console/configMgr` → busque `CORSPolicyImpl` para confirmar.

---

## Parte 2 — UE Service Local

O UE Service local é necessário para que o `experience.adobe.com` consiga se comunicar com o seu AEM local (que é inacessível pela internet).

### 2.1 — Gerar certificados HTTPS (única vez)

O serviço precisa de HTTPS. Os certificados já existem em `../editor/`:

```
editor/
├── localhost.pem       # certificado
├── localhost-key.pem   # chave privada
└── universal-editor-service.cjs
```

Se não existirem, gere com:

```bash
# PowerShell
openssl req -newkey rsa:2048 -nodes -keyout localhost-key.pem -x509 -days 365 -out localhost.pem -subj "/CN=localhost"
```

### 2.2 — Configurar o `.env` do serviço UE

Arquivo `../editor/.env`:

```env
UES_PORT=8001
UES_PRIVATE_KEY=./localhost-key.pem
UES_CERT=./localhost.pem
UES_TLS_REJECT_UNAUTHORIZED=false
```

### 2.3 — Iniciar o serviço

```bash
cd ../editor
node universal-editor-service.cjs
```

Saída esperada:
```
Universal Editor Service listening on port 8001
```

Mantenha este terminal aberto durante o desenvolvimento.

---

## Parte 3 — Next.js

### 3.1 — Instalar dependências

```bash
npm install
```

### 3.2 — Variáveis de ambiente

O arquivo `.env` na raiz do `project-next/`:

```env
# AEM (server-side — usado pelo Next.js para buscar conteúdo)
AEM_HOST=http://localhost:4502
AEM_AUTH_USER=admin
AEM_AUTH_PASS=admin
AEM_ENV=local

# AEM (client-side — usado pelo browser/UE para meta tags de conexão)
NEXT_PUBLIC_AEM_HOST=http://localhost:4502
NEXT_PUBLIC_AEM_ENV=local

# UE Service local (comente para usar o UE sem serviço local)
NEXT_PUBLIC_UE_SERVICE=https://localhost:8001
```

> **Nota**: `AEM_HOST` é HTTP porque o AEM local roda sem SSL por padrão. O Next.js faz os fetches server-side sem restrição de mixed content.

### 3.3 — Iniciar o Next.js com HTTPS

O UE exige que a página renderizada esteja em HTTPS (iframe cross-origin):

```bash
npx next dev --experimental-https
```

Ou via script (já configurado no `package.json`):

```bash
npm run dev
```

O que acontece:
1. `predev` → gera os registries de componentes (`src/common/generated/registry/`)
2. Next.js sobe em `https://localhost:3000` com certificado autoassinado
3. `NODE_TLS_REJECT_UNAUTHORIZED=0` é aplicado para aceitar o cert do UE Service

---

## Parte 4 — Universal Editor

### 4.1 — Acessar o UE

```
https://experience.adobe.com/#/@bancobradesco/aem/editor/canvas/localhost:3000/content/portal-banco-bradesco.html
```

> Substitua `bancobradesco` pelo seu tenant Adobe e o path pela página desejada.

### 4.2 — Autenticar no AEM local (Local developer login)

O UE exibe um painel **"Local developer login"**. Isso funciona porque:
- O `SameSite=None` (configurado no Passo 1.2) permite que o cookie `login-token` do AEM seja enviado ao contexto cross-origin do UE.

1. Digite `admin` / `admin`
2. Clique **Log in**
3. O UE conecta ao AEM e o conteúdo da página fica editável

#### Alternativa — Authentication Header (se o login ainda falhar)

Na toolbar do UE, clique no ícone de **pessoa com engrenagem** e adicione:

```
Authorization: Basic YWRtaW46YWRtaW4=
```

> `YWRtaW46YWRtaW4=` é `admin:admin` em Base64. Troque se suas credenciais forem diferentes:
> ```bash
> echo -n "usuario:senha" | base64
> ```

---

## Ordem de inicialização

```
1. Iniciar AEM Author         →  http://localhost:4502
2. Deploy Maven (1x ou quando mudar OSGi)
   cd ../portal-banco-bradesco && mvn clean install -PautoInstallSinglePackage
3. Iniciar UE Service         →  cd ../editor && node universal-editor-service.cjs
4. Iniciar Next.js            →  npm run dev   (ou npx next dev --experimental-https)
5. Abrir UE no browser        →  https://experience.adobe.com/#/@<tenant>/aem/editor/...
```

---

## Estrutura do Projeto

```
project-next/
├── .env                          # Variáveis de ambiente
├── next.config.ts                # Config Next.js
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Bootstrap UE (meta tags aemconnection, cors.js)
│   │   ├── page.tsx              # Redirect / → página inicial
│   │   └── [...slug]/
│   │       └── page.tsx          # Renderiza qualquer página AEM (rota dinâmica)
│   ├── frontend/
│   │   ├── components/           # Componentes React (cada um com definition.ts)
│   │   └── layouts/              # Layouts de página
│   ├── server/
│   │   ├── cms/
│   │   │   ├── providers/aem/
│   │   │   │   ├── client.ts     # Fetch de dados do AEM (.infinity.json)
│   │   │   │   └── auth.ts       # Basic Auth / IMS OAuth
│   │   │   └── aem-adapter.ts    # Mapeia PortalPage → NormalizedPage
│   │   └── editor/               # UE: component definitions, filters, models
│   └── common/generated/
│       └── registry/             # Auto-gerado por npm run generate:registries
```

---

## Troubleshooting

| Sintoma | Causa | Solução |
|---|---|---|
| `fetch failed` ao carregar página | `AEM_HOST` aponta para porta errada ou AEM desligado | Verifique se AEM está em `http://localhost:4502` e `.env` está correto |
| `401` no AEM fetch | Credenciais incorretas | Verifique `AEM_AUTH_USER` / `AEM_AUTH_PASS` no `.env` |
| `404` na página | Path não existe no AEM | Crie a página no AEM Sites Console |
| Login UE falha com `Invalid username or password` | Mixed content (HTTPS→HTTP) bloqueando o cookie | Use o **Authentication Header** como alternativa |
| Login UE retorna `401` | OSGi `SameSite=None` não deployado | Rode o Maven deploy (Parte 1.3) |
| Componente não aparece | Registry desatualizado | `npm run generate:registries` |
| `ERR_CERT_AUTHORITY_INVALID` no browser | Certificado autoassinado do Next.js | Acesse `https://localhost:3000` e aceite o certificado manualmente |
