# 03 — Criando páginas no AEM

## Como o portal resolve URLs

```
URL do browser          → Portal busca no AEM
/html/corporate/home    → /content/bradesco-clone/html/corporate/home.infinity.json
/landing/oferta         → /content/bradesco-clone/landing/oferta.infinity.json
                          (fallback: /content/bradesco-clone/landing/oferta/index.infinity.json)
```

O `AEM_CONTENT_PREFIX` (`.env`) define o nó raiz no JCR.

---

## Passo a passo: criar uma página no AEM Author

### 1. Acessar o Sites Console

`http://localhost:4502/sites.html/content/bradesco-clone`

### 2. Criar a estrutura de pastas

Se precisar de subpastas (ex: `html/corporate`), crie cada nível:

- Clique em **Create → Page**
- Selecione o template **Blank Page** (ou o template do projeto)
- Nome da página deve estar em **kebab-case** (ex: `home`, `sobre-nos`)

### 3. Estrutura mínima da página no JCR

O portal lê os dados via `.infinity.json`. A estrutura mínima esperada em `jcr:content` é:

```json
{
  "jcr:primaryType": "cq:PageContent",
  "jcr:title": "Título da Página",
  "sling:resourceType": "portal-banco-bradesco/components/page",
  "componentGroups": ["html/_shared"],
  "root": {}
}
```

### 4. Adicionar seções (componentes)

Cada seção é um nó filho dentro de `jcr:content/root`. Propriedades obrigatórias:

| Propriedade | Tipo | Descrição |
|---|---|---|
| `sling:resourceType` | String | `portal-banco-bradesco/components/sections/{name}` |
| `sectionType` | String | Nome do componente (ex: `hero`) |
| `version` | String | Versão do componente (ex: `v1`) |
| `componentGroup` | String | Grupo do componente (ex: `html/_shared`) |

Exemplo de nó para o Hero:

```json
{
  "jcr:primaryType": "nt:unstructured",
  "sling:resourceType": "portal-banco-bradesco/components/sections/hero",
  "sectionType": "hero",
  "version": "v1",
  "componentGroup": "html/_shared",
  "title": "Bem-vindo ao Portal",
  "subtitle": "Soluções financeiras para você"
}
```

### 5. Definir `componentGroups` na página

O campo `componentGroups` na `jcr:content` da página controla quais grupos de componentes ficam disponíveis no picker do Universal Editor.

Exemplo via CRXDE em `/content/bradesco-clone/html/corporate/home/jcr:content`:

```
componentGroups = ["html/_shared"]   (String[])
```

---

## Propriedades de página disponíveis

| Propriedade JCR | Tipo | Descrição |
|---|---|---|
| `jcr:title` | String | Título principal da página |
| `pageTitle` | String | Título exibido no `<title>` do browser |
| `description` | String | Descrição da página |
| `metaTitle` | String | Título SEO |
| `metaDescription` | String | Descrição SEO |
| `metaKeywords` | String | Palavras-chave SEO (separadas por vírgula) |
| `canonicalUrl` | String | URL canônica |
| `ogTitle` | String | Título Open Graph |
| `ogDescription` | String | Descrição Open Graph |
| `ogImage` | String | Path DAM da imagem OG |
| `ogType` | String | `website` ou `article` |
| `favicon` | String | Path DAM do favicon |
| `pageLayout` | String | Layout: `default`, `full-width` etc. |
| `segment` | String | Segmento visual: `classic`, `private` etc. |
| `dsMode` | String | `none`, `tokens-only` ou `full` |
| `dsVersion` | String | Versão do Design System (ex: `1.33.6`) |
| `componentGroups` | String[] | Grupos de componentes disponíveis no picker |

---

## Atualizando uma página via CRXDE

1. Acesse `http://localhost:4502/crx/de/index.jsp`
2. Navegue até `/content/bradesco-clone/{seu-path}/jcr:content`
3. Clique no nó, edite as propriedades no painel da direita
4. Clique em **Save All** (Ctrl+S)
5. O portal busca dados frescos (`no-store` em local) — recarregue o browser

---

## Fallback `/index`

Se a URL `/exemplo` retornar 404 no JCR, o portal tenta automaticamente `/exemplo/index`. Isso permite ter a estrutura:

```
/content/bradesco-clone/html/
└── corporate/            ← nó pai (sem jcr:content próprio)
    └── home/             ← nó com jcr:content → URL: /html/corporate/home
```
