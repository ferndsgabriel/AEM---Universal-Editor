# 05 — Universal Editor (UE)

## O que é o Universal Editor

O Universal Editor (UE) é o editor visual do Adobe Experience Manager. Ele permite que autores editem conteúdo diretamente na página renderizada pelo portal, sem precisar navegar pelo Author do AEM.

O UE comunica-se com o portal via atributos `data-aue-*` injetados nos elementos React e com o AEM via APIs de conteúdo (JCR).

---

## Arquitetura de integração

```
Browser (UE)
    ↓ abre URL do portal com parâmetros UE
Portal (Next.js :3000)
    ↓ injeta scripts de definição + data-aue-* nos elementos
    ↓ respostas inline: component+json, filter+json, model+json
UE Service (:8001 local / cloud)
    ↓ lê definições de componentes
    ↓ persiste edições diretamente no AEM JCR
AEM Author (:4502)
    ↓ guarda os dados
Portal
    ↓ router.refresh() → busca dados atualizados
```

---

## Configuração inicial

### 1. Variáveis de ambiente

```env
NEXT_PUBLIC_AEM_ENV=local

# UE local (serviço ue-local rodando em :8001)
NEXT_PUBLIC_UE_SERVICE=https://localhost:8001

# Para usar o UE da cloud, remova ou comente a linha acima
```

### 2. Scripts injetados automaticamente (`layout.tsx`)

O `RootLayout` injeta automaticamente os scripts do UE quando `NEXT_PUBLIC_AEM_ENV !== "prod"`:

```html
<!-- Conexão com o AEM Author -->
<meta name="urn:adobe:aue:system:aem"
      content="aem:http://localhost:4502" />

<!-- URL do UE Service (local ou cloud) -->
<meta name="urn:adobe:aue:config:service"
      content="https://localhost:8001" />

<!-- Script do UE Coral (carregado do AEM) -->
<script src="http://localhost:4502/libs/universal-editor/cors/connection.min.js" async />

<!-- Definições globais de modelo (model+json) -->
<script type="application/vnd.adobe.aue.model+json"
        src="/api/universal-editor/model-definition" async />
```

### 3. Scripts inline por página (`[...slug]/page.tsx`)

Por página, dois scripts inline são injetados (filtrados pelos `componentGroups` da página):

```html
<!-- Componentes disponíveis no picker desta página -->
<script type="application/vnd.adobe.aue.component+json">
  { "groups": [...], "page": { "resourceType": "...", "model": "page" } }
</script>

<!-- Filtro de seções desta página -->
<script type="application/vnd.adobe.aue.filter+json">
  [{ "id": "page-sections", "components": ["html/_shared--hero-v1", ...] }]
</script>
```

---

## Atributos `data-aue-*`

Cada seção editável deve ter os atributos corretos. Eles são gerados pela função `getEditorProps()`:

```tsx
import { getEditorProps } from "@/server/editor/props";

<section
  {...getEditorProps({
    resource: _path,          // path JCR do nó (ex: /content/bradesco-clone/html/home/jcr:content/root/hero_0)
    type: "component",        // "component" para seções
    model: MODEL_ID,          // modelId da definition.ts (ex: "html-shared--hero")
    label: "Hero v1",         // label no UE
  })}
>
```

Atributos gerados:

| Atributo | Valor | Descrição |
|---|---|---|
| `data-aue-resource` | `aem:{_path}` | Nó JCR que o UE vai editar |
| `data-aue-type` | `component` | Tipo de editável |
| `data-aue-model` | `html-shared--hero` | Modelo de campos no painel lateral |
| `data-aue-label` | `Hero v1` | Label exibido no painel |

### Campos editáveis inline

Cada campo editável inline (título, texto) precisa dos atributos próprios:

```tsx
<h1
  data-aue-prop="title"
  data-aue-type="text"
  data-aue-label="Título"
>
  {title}
</h1>
```

---

## Endpoints da API

Todos em `src/app/api/universal-editor/`:

| Endpoint | Método | Descrição |
|---|---|---|
| `/api/universal-editor/component-definition` | GET | Todos os componentes registrados |
| `/api/universal-editor/model-definition` | GET | Modelos de campos de todos os componentes |
| `/api/universal-editor/filter-definition` | GET | Filtros globais de seções |
| `/api/universal-editor/component-groups` | GET | Lista de grupos registrados |

---

## Usando o UE na prática

### Abrindo o editor

1. Vá para `https://experience.adobe.com/#/aem/editor/canvas`
2. Insira a URL do portal: `http://localhost:3000/html/corporate/home`
3. O UE abre a página dentro de um iframe e mostra o painel de edição

### Editando uma seção

1. Clique na seção na página → o painel lateral mostra os campos
2. Edite os campos → o UE persiste diretamente no JCR via requisições ao AEM
3. O portal detecta a mudança e chama `router.refresh()` → dados atualizados sem recarregar

### Adicionando uma seção

1. Clique em **+** na barra de toolbar da página
2. O picker mostra os componentes dos grupos configurados em `componentGroups` da página
3. Selecione o componente → ele é criado como nó filho em `jcr:content/root`

### Reordenando seções

Arraste e solte as seções diretamente no canvas do UE.

---

## Resolução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| Painel UE não abre | Scripts não carregados | Verifique se `NEXT_PUBLIC_AEM_ENV !== "prod"` |
| `401` ao editar | Token UE inválido | Faça login no AEM local (`http://localhost:4502`), depois abra o UE |
| Componente não aparece no picker | Não está no `componentGroups` da página | Adicione o grupo no CRXDE: `componentGroups = ["html/_shared"]` |
| Campo editado não persiste | ResourceType incorreto | Verifique `sling:resourceType` no nó JCR |
| Componente renderiza sem dados | `version` ausente no nó JCR | Adicione `version: v1` ao nó via CRXDE |
