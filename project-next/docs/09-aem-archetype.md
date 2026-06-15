# 09 — AEM Archetype: setup mínimo para o portal

## Por que o Archetype é necessário

O portal Next.js busca dados do AEM via `.infinity.json` (raw JCR) — **não precisa de Java, Sling Models nem HTL**. Mesmo assim, você precisa de um projeto AEM instalado no Author local por três razões:

| Necessidade | Por quê |
|---|---|
| **CORS OSGi config** | Sem ela, o AEM bloqueia requisições do portal (`localhost:3000`) e do UE (`experience.adobe.com`). |
| **Sling Referrer Filter** | Sem ele, o AEM rejeita POSTs vindos de origens diferentes (UE gravando no JCR). |
| **Template de página** | Para criar páginas no Sites Console (`localhost:4502/sites.html`) você precisa de pelo menos um template disponível. |

> **Componentes não precisam de stubs no `/apps/`**. No UE headless, os componentes são definidos pelo portal via `definition.ts` e servidos pelos endpoints `/api/universal-editor/*`. O AEM apenas armazena os dados como nós JCR — quem renderiza é o Next.js. O `sling:resourceType` nos nós é só uma string de identificação, não precisa resolver para nada em `/apps/`.

---

## Pré-requisitos

- Java 11+: `java -version`
- Maven 3.8+: `mvn -version`
- AEM Author rodando em `http://localhost:4502`

---

## 1. Gerar o projeto com o Archetype

Execute no terminal (fora da pasta `portal/`):

```bash
mvn -B org.apache.maven.plugins:maven-archetype-plugin:3.3.1:generate \
 -D archetypeGroupId=com.adobe.aem \
 -D archetypeArtifactId=aem-project-archetype \
 -D archetypeVersion=56\
 -D appTitle="Portal Bradesco" \
 -D appId="portal-banco-bradesco" \
 -D groupId="br.com.bradesco"

> **`appId="portal-banco-bradesco"`** é o valor mais importante — ele deve bater exatamente com o `RESOURCE_TYPE_BASE` do portal:
> ```ts
> // src/server/editor/providers/aem/definitions.ts
> const RESOURCE_TYPE_BASE = "portal-banco-bradesco/components/sections";
> ```

Isso cria a pasta `portal-banco-bradesco/` com a estrutura Maven.

---

## 2. Estrutura gerada (o que importa)

```
portal-banco-bradesco/
├── ui.apps/          ← nó base /apps/portal-banco-bradesco/ (sem componentes)
├── ui.content/       ← conteúdo inicial em /content/
├── ui.config/        ← OSGi configs (CORS, Referrer Filter, etc.)
└── all/              ← pacote agregador para deploy
```

> **`ui.apps`** é gerado pelo archetype mas você não cria componentes nele. Serve apenas para registrar o namespace `/apps/portal-banco-bradesco/` no JCR.

---

## 3. Adicionar as OSGi configs obrigatórias

Em `ui.config/src/main/content/jcr_root/apps/portal-banco-bradesco/osgiconfig/`:

### 3a. CORS — para Author local

Crie `config.author/com.adobe.granite.cors.impl.CORSPolicyImpl~portal.cfg.json`:

```json
{
  "alloworigin": [
    "http://localhost:3000",
    "https://experience.adobe.com",
    "https://localhost:8001"
  ],
  "alloworiginregexp": [],
  "allowedpaths": [
    "/content/bradesco-clone/.*",
    "/libs/granite/csrf/token.json"
  ],
  "allowedheaders": [
    "Origin",
    "Accept",
    "Content-Type",
    "Authorization",
    "X-Forwarded-Proto",
    "x-aem-.*"
  ],
  "allowedmethods": ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"],
  "maxage": 3600,
  "supportscredentials": true,
  "exposedheaders": ["*"]
}
```

### 3b. Sling Referrer Filter

Crie `config.author/org.apache.sling.security.impl.ReferrerFilter.cfg.json`:

```json
{
  "allow.empty": false,
  "allow.hosts": [
    "localhost:3000",
    "localhost:8001"
  ],
  "allow.hosts.regexp": [
    ".*\\.adobeaemcloud\\.com",
    ".*experience\\.adobe\\.com",
    ".*localhost.*"
  ],
  "filter.methods": ["POST", "PUT", "DELETE", "COPY", "MOVE"]
}
```

### 3c. Universal Editor CORS (AEM 6.5 com feature pack UE)

Crie `config.author/com.adobe.granite.universaleditor.impl.UECorsFilterImpl.cfg.json`:

```json
{
  "allowedOrigins": [
    "https://experience.adobe.com",
    "https://localhost:8001"
  ]
}
```

---

## 4. Criar a estrutura de conteúdo inicial

Em `ui.content/src/main/content/jcr_root/content/`, crie `bradesco-clone/.content.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<jcr:root xmlns:jcr="http://www.jcp.org/jcr/1.0"
          xmlns:sling="http://sling.apache.org/jcr/sling/1.0"
    jcr:primaryType="sling:Folder"
    jcr:title="Bradesco Clone"/>
```

---

## 5. Build e deploy no AEM local

```bash
cd portal-banco-bradesco
mvn clean install -PautoInstallSinglePackage
```

Isso compila, empacota e instala tudo no AEM em `http://localhost:4502`.

Verifique em: `http://localhost:4502/crx/de/index.jsp#/apps/portal-banco-bradesco`

---

## 6. Criar uma página de teste via Sites Console

1. Acesse `http://localhost:4502/sites.html/content/bradesco-clone`
2. **Create → Page**
3. Selecione o template gerado pelo archetype (ex: "Content Page")
4. Nome: `home`, Título: `Home`
5. Confirme a criação

A página estará em `/content/bradesco-clone/home`.

---

## 7. Verificar no portal

Acesse `http://localhost:3000/home` — o portal buscará:
```
http://localhost:4502/content/bradesco-clone/home.infinity.json
```

Se retornar os dados, a integração está funcionando.

---

## Resumo: o que o Archetype faz por você

| O que instala | Onde no JCR | Para quê |
|---|---|---|
| Namespace base | `/apps/portal-banco-bradesco/` | Registra o app no JCR |
| CORS config | OSGi config no Author | Portal e UE conseguem fazer requests |
| Referrer Filter | OSGi config no Author | UE consegue gravar no JCR |
| Conteúdo inicial | `/content/bradesco-clone/` | Base para criar páginas |

---

## O que você NÃO precisa no Archetype

Como o portal usa Next.js para renderização e `.infinity.json` para dados:

- ❌ Stubs de componente em `/apps/` — os componentes são definidos pelo portal via `definition.ts`
- ❌ Sling Models (Java)
- ❌ HTL/Sightly templates
- ❌ Frontend module (webpack/clientlibs)
- ❌ Core Components
- ❌ Dispatcher config
