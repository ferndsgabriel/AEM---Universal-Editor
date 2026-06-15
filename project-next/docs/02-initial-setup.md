# 02 — Setup inicial: Next.js + AEM local

## Parte A — Criando o Next.js do zero

> Se você já tem o projeto clonado, pule para a Parte B.

### 1. Criar o projeto Next.js

```bash
npx create-next-app@latest portal --typescript --app --no-tailwind --no-eslint --src-dir
cd portal
```

### 2. Estrutura de pastas esperada

```
portal/
├── scripts/
│   ├── generate-component-registries.ts
│   └── registry-utils.ts
├── src/
│   ├── app/
│   │   ├── [...slug]/page.tsx
│   │   ├── api/universal-editor/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── common/
│   │   ├── generated/registry/      ← gerado automaticamente
│   │   ├── sites/auto-registry.ts
│   │   ├── types/
│   │   └── utils/
│   ├── frontend/
│   │   ├── components/html/
│   │   ├── layouts/
│   │   └── utils/
│   └── server/
│       ├── cms/
│       ├── components/resolver.tsx
│       └── editor/
├── .env
├── next.config.ts
├── package.json
└── tsconfig.json
```

### 3. Dependências necessárias

```bash
npm install next@16 react@19 react-dom@19
npm install -D typescript @types/node @types/react tsx prettier cross-env
```

### 4. Configurar `tsconfig.json`

Certifique-se que o alias `@/` aponte para `src/`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    },
    "moduleResolution": "bundler",
    "module": "esnext",
    "jsx": "react-jsx"
  }
}
```

### 5. Configurar `next.config.ts`

```ts
import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '4502' }
    ]
  }
};
export default nextConfig;
```

### 6. Scripts no `package.json`

```json
{
  "scripts": {
    "predev": "npm run generate:registries",
    "dev": "cross-env NODE_TLS_REJECT_UNAUTHORIZED=0 next dev --port 3000",
    "prebuild": "npm run generate:registries",
    "build": "next build",
    "generate:registries": "tsx scripts/generate-component-registries.ts"
  }
}
```

---

## Parte B — Configurando o AEM local (porta 4502)

### 1. Iniciar o AEM Author

Execute o JAR do AEM Author:

```bash
java -jar aem-author-p4502.jar -gui
```

Aguarde o Author inicializar na URL: `http://localhost:4502`

Login padrão: `admin / admin`

### 2. Configurar o Universal Editor no AEM (IMS)

> **Quando é necessário:** somente se você quiser usar o UE da cloud (`https://experience.adobe.com`) apontando para o AEM local.
> Se usar apenas o UE local (`:8001`) + Basic Auth, **pule este passo**.

Acesse **Tools → Security → Adobe IMS Configurations → Create** e preencha:

| Campo | Valor |
|---|---|
| **Cloud Solution** | `Adobe Experience Manager` |
| **Title** | `UE Local Dev` (qualquer nome descritivo) |
| **Authorization Server** | `https://ims-na1.adobelogin.com` |
| **Client Id** | Client ID do seu projeto no Adobe Developer Console |
| **Client Secret** | Client Secret do seu projeto no Adobe Developer Console |
| **Scope** | `AdobeID,openid,aem.sites.content` |
| **Org Id** | Seu Org ID no formato `XXXXXXXXXXXXXXXX@AdobeOrg` |

> **Onde obter Client ID, Client Secret e Org ID:**
> 1. Acesse `https://developer.adobe.com/console`
> 2. Crie um projeto → **Add API → Adobe Experience Manager**
> 3. Escolha **OAuth Server-to-Server** (JWT está depreciado, conforme aviso da tela)
> 4. Os valores aparecerão na aba **Credentials** do projeto

> **Nota:** o aviso amarelo na tela ("JWT credentials are deprecated") confirma que você deve usar **OAuth Server-to-Server** — não crie configuração JWT.

### 3. Habilitar CORS no AEM para o portal

Acesse **Tools → Operations → Web Console → OSGi → Configuration**

Procure por **Adobe Granite Cross-Origin Resource Sharing Policy** e adicione:

```
Allowed Origins: http://localhost:3000
Allowed Methods: GET, HEAD, POST
Allowed Headers: Content-Type, Authorization
Support Credentials: true
```

### 4. Verificar o AEM Externalizer

**Tools → Deployment → Replication → Agents on Author → Default Agent**

Certifique-se que o Externalizer aponta para `http://localhost:4503` (Publish) e `http://localhost:4502` (Author).

### 5. Estrutura de conteúdo esperada no JCR

```
/content/bradesco-clone/
└── html/
    └── corporate/
        └── home/
            └── jcr:content/
                ├── jcr:primaryType: cq:PageContent
                ├── jcr:title: "Home"
                └── root/
                    └── hero_0/
                        ├── sling:resourceType: portal-banco-bradesco/components/sections/hero
                        ├── sectionType: hero
                        ├── version: v1
                        ├── title: "Bem-vindo"
                        └── subtitle: "Portal Bradesco"
```

### 6. Configurar o `AEM_CONTENT_PREFIX`

O prefixo padrão é `/content/bradesco-clone`. Se você usar outro caminho, adicione no `.env`:

```env
AEM_CONTENT_PREFIX=/content/seu-projeto
```

---

## Parte C — Verificando a integração

1. AEM rodando em `http://localhost:4502`
2. Portal rodando em `http://localhost:3000`
3. Acesse `http://localhost:3000/html/corporate/home`
4. O portal buscará `http://localhost:4502/content/bradesco-clone/html/corporate/home.infinity.json`
5. Mapeará os nós JCR em componentes React e renderizará a página
