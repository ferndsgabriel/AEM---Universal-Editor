# 06 — Arquitetura do Portal

## Visão geral

```
┌─────────────────────────────────────────────────────────────────┐
│                         Next.js (App Router)                    │
│                                                                 │
│  src/app/[...slug]/page.tsx  ←──── rota catch-all              │
│         │                                                       │
│         ▼                                                       │
│  src/server/cms/              ←──── adapter CMS-agnóstico       │
│         │                                                       │
│         ▼                                                       │
│  src/server/cms/providers/aem/client.ts  ←── busca JCR         │
│         │                                                       │
│         ▼                                                       │
│  src/server/components/resolver.tsx  ←── resolve componentes   │
│         │                                                       │
│         ▼                                                       │
│  src/common/generated/registry/  ←── registry gerado           │
│         │                                                       │
│         ▼                                                       │
│  src/frontend/components/  ←── componentes React               │
└─────────────────────────────────────────────────────────────────┘
           ↕
     AEM Author :4502
```

---

## Camadas da arquitetura

### 1. `src/app/` — Roteamento (Next.js App Router)

- **`[...slug]/page.tsx`**: rota catch-all que intercepta qualquer URL e a converte em path de conteúdo AEM.
- **`layout.tsx`**: root layout — injeta scripts do Universal Editor, meta-tags globais.
- **`api/universal-editor/`**: endpoints que servem as definições de componentes, modelos e filtros para o UE.

### 2. `src/server/cms/` — Camada CMS (Server-side)

Responsável por buscar e normalizar dados do CMS. Completamente agnóstica ao framework de frontend.

```
src/server/cms/
├── index.ts           ← exports públicos (getPage, buildAssetUrl)
├── adapter.ts         ← interface CMS genérica
├── aem-adapter.ts     ← implementação AEM
└── providers/aem/
    ├── client.ts      ← HTTP fetch do JCR + mapeamento JCR→PortalPage
    └── auth.ts        ← geração do header Authorization
```

**Fluxo de dados:**

```
URL /html/corporate/home
  ↓
aem-adapter.getPage("html/corporate/home")
  ↓
client.fetchPage("html/corporate/home")
  ↓
GET http://localhost:4502/content/bradesco-clone/html/corporate/home.infinity.json
  ↓
mapRawJcrToPortalPage(rawJson) → PortalPage
  ↓
aem-adapter.normalizePage(portalPage) → NormalizedPage
```

**Por que `.infinity.json` em vez de `.model.json`?**

O `.model.json` depende do Sling Model Exporter (Java bundle no AEM). Este portal não tem bundle Java — então usa o `.infinity.json` (JSON bruto do JCR) e faz o mapeamento no próprio cliente TypeScript.

### 3. `src/server/components/` — Resolver de Componentes

```
src/server/components/
└── resolver.tsx
```

`resolveComponent({ group, name, version, data })`:

1. Monta a chave qualificada: `"html/_shared/hero@v1"`
2. Busca no `componentRegistry` (lookup O(1) via Map)
3. Carrega o módulo do componente React e o mapper em paralelo (`Promise.all`)
4. Aplica o mapper: `rawData → props do componente`
5. Retorna `<Suspense><ErrorBoundary><Component {...props} /></ErrorBoundary></Suspense>`

`resolveGroupForSection(type, version, pageGroups)`:
- Para cada grupo da página, verifica se existe `{group}/{type}@{version}` no registry
- Retorna o primeiro grupo que tiver o componente

### 4. `src/common/` — Shared (server + client)

```
src/common/
├── generated/
│   └── registry/index.ts    ← GERADO AUTOMATICAMENTE (nunca edite)
├── sites/
│   └── auto-registry.ts     ← facade: getAllComponents(), getSingletonTypes()
├── types/
│   ├── aem.ts               ← tipos AEM (PortalPage, AemSection)
│   ├── component.ts         ← ComponentDefinition, ComponentField
│   ├── page.ts              ← NormalizedPage, NormalizedSection
│   ├── registry.ts          ← RegistryEntry, AnyData
│   └── registry-keys.ts     ← QualifiedComponentKey (branded type)
└── utils/
    └── registry-keys.ts     ← parse/validate qualified keys
```

**O Registry gerado** (`generated/registry/index.ts`) é um `Map<QualifiedComponentKey, RegistryEntry>`:

```ts
type QualifiedComponentKey = `${string}/${string}@${string}`;

interface RegistryEntry {
  definition: ComponentDefinition;
  load: () => Promise<{ default: React.ComponentType<AnyData> }>;
  loadMapper?: () => Promise<{ default: MapperFn }>;
}
```

### 5. `src/frontend/components/` — Componentes React

```
src/frontend/components/html/
└── {group}/sections/{ComponentName}/{version}/
    ├── {ComponentName}.tsx   ← componente React puro
    ├── definition.ts         ← metadados + campos do UE
    └── mapper.ts             ← JCR data → React props
```

Cada componente tem três responsabilidades separadas:
- **`.tsx`**: renderização (apresentação)
- **`definition.ts`**: contrato com o UE (campos, grupos, versões)
- **`mapper.ts`**: transformação de dados (normalização)

### 6. `src/server/editor/` — Plugin do Editor

```
src/server/editor/
├── index.ts          ← singleton EditorPlugin
├── types.ts          ← interfaces do plugin
├── props.ts          ← getEditorProps() — gera data-aue-* atributos
├── noop-editor.ts    ← no-op para produção
└── providers/aem/
    ├── editor.ts     ← implementação AEM do EditorPlugin
    └── definitions.ts ← builders: component-definition, model-definition, filter-definition
```

**`getEditorProps()`** retorna atributos React ou objeto vazio, dependendo se o editor está habilitado:

```ts
// Em dev/staging → retorna os atributos
{ "data-aue-resource": "aem:/content/...", "data-aue-type": "component", ... }

// Em produção → retorna {}
{}
```

### 7. `scripts/` — Geração de Registry

```
scripts/
├── generate-component-registries.ts   ← script principal
└── registry-utils.ts                  ← validações e utilitários
```

O script:
1. Varre `src/frontend/components/**/definition.ts` recursivamente
2. Faz dynamic `import()` de cada `definition.ts`
3. Valida nomes (kebab-case), versões, modelIds
4. Gera `src/common/generated/registry/index.ts` com o Map estático
5. Formata com Prettier

---

## Fluxo completo de uma requisição

```
1. Browser → GET http://localhost:3000/html/corporate/home

2. Next.js → [...slug]/page.tsx
   - slug = ["html", "corporate", "home"]
   - path = "html/corporate/home"

3. getPage("html/corporate/home")
   → aem-adapter.getPage()
   → client.fetchPage()
   → GET http://localhost:4502/content/bradesco-clone/html/corporate/home.infinity.json
   → mapRawJcrToPortalPage() → PortalPage
   → normalizePage() → NormalizedPage

4. Para cada section em page.sections:
   - resolveGroupForSection(type, version, page.componentGroups)
   - resolveComponent({ group, name, version, data })
     → componentRegistry.get("html/_shared/hero@v1")
     → Promise.all([entry.load(), entry.loadMapper()])
     → mapper(rawData) → props
     → <Hero {...props} />

5. Editor scripts (se UE habilitado):
   - editorPlugin.getFullComponentDefinitions(componentGroups) → component+json
   - editorPlugin.getFilterForGroups(componentGroups) → filter+json

6. Layout:
   - layouts[page.pageLayout ?? "default"]
   - <DefaultLayout page={page}>{sections}</DefaultLayout>

7. HTML renderizado → browser
```

---

## Tipos de dados e contratos

### `PortalPage` (dados brutos do AEM)

```ts
interface PortalPage {
  path: string;
  title: string;
  sections: Array<{ id: string; type: string; version: string; data: Record<string, unknown> }>;
  componentGroups: string[];
  // ... metadados da página
}
```

### `NormalizedPage` (dados normalizados para o frontend)

```ts
interface NormalizedPage extends PortalPage {
  pageLayout?: string;
  segment?: string;
  dsMode?: "none" | "tokens-only" | "full";
  dsVersion?: string;
  ueEnabled: boolean;
}
```

### `ComponentDefinition` (contrato de componente)

```ts
interface ComponentDefinition {
  modelId: string;          // "html-shared--hero"
  name: string;             // "hero"
  version: string;          // "v1"
  title: string;            // "Hero Section"
  group: string;            // "html/_shared"
  fields: ComponentField[]; // campos do UE
  singleton?: boolean;      // apenas uma ocorrência por página
  minDsVersion?: string;    // versão mínima do Design System
}
```
