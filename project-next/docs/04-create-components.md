# 04 — Criando novos componentes

## Estrutura de um componente

Cada componente vive em:

```
src/frontend/components/html/{group}/{ComponentName}/{version}/
├── {ComponentName}.tsx    ← React component
├── definition.ts          ← metadados + campos do UE
└── mapper.ts              ← transforma dados JCR → props do componente
```

**Exemplo real (Hero v1):**

```
src/frontend/components/html/common/sections/Hero/v1/
├── Hero.tsx
├── definition.ts
└── mapper.ts
```

---

## Passo a passo: criar um novo componente

### 1. Escolher o grupo

O grupo define o agrupamento no picker do Universal Editor e no registry.

- Grupos existentes ficam em `src/frontend/components/html/`
- Use `common/sections` para componentes compartilhados entre páginas
- Crie subpastas para grupos específicos (ex: `corporate/sections`, `landing/sections`)

O nome do grupo no `definition.ts` segue o padrão: `html/{subfolder}` (ex: `html/_shared`, `html/corporate`).

### 2. Criar o arquivo `definition.ts`

```ts
import type { ComponentDefinition } from "@/common/types/aem";

export const MODEL_ID = "html-shared--meu-componente";

const definition: ComponentDefinition = {
  modelId: MODEL_ID,
  name: "meu-componente",        // kebab-case, único no grupo
  version: "v1",
  title: "Meu Componente",
  description: "Descrição breve exibida no picker do UE",
  group: "html/_shared",         // deve ser kebab-case com / permitido
  icon: "text",                  // ícone do picker (Adobe Spectrum Icons)
  fields: [
    { name: "title",    label: "Título",    type: "text" },
    { name: "subtitle", label: "Subtítulo", type: "text" },
    {
      name: "image",
      label: "Imagem",
      type: "asset",
      filter: {
        mimeTypes: ["image/png", "image/jpeg", "image/webp"],
        path: "/content/dam/bradesco",
      },
    },
    { name: "link",    label: "Link",    type: "link" },
    { name: "visible", label: "Visível", type: "boolean" },
    {
      name: "variant",
      label: "Variante",
      type: "select",
      options: [
        { label: "Padrão", value: "default" },
        { label: "Destaque", value: "featured" },
      ],
    },
  ],
};

export default definition;

// Loader para code splitting — obrigatório
export const load = () => import("./{ComponentName}");
```

### 3. Criar o arquivo `mapper.ts`

O mapper normaliza os dados brutos do JCR para as props do componente React.

```ts
import type { MapperFn } from "@/common/types/aem";

const mapMeuComponente: MapperFn = (data) => ({
  title:    (data.title    as string | undefined) ?? "",
  subtitle: (data.subtitle as string | undefined) ?? "",
  image:    data.image  as string | undefined,
  link:     data.link   as string | undefined,
  visible:  (data.visible as boolean | undefined) ?? true,
  variant:  (data.variant  as string | undefined) ?? "default",
  _path:    data._path,
});

export default mapMeuComponente;

// Loader para code splitting — obrigatório
export const loadMapper = () => import("./mapper");
```

### 4. Criar o componente React

```tsx
import { getEditorProps } from "@/server/editor/props";
import { buildAssetUrl } from "@/server/cms";
import { MODEL_ID } from "./definition";

interface MeuComponenteProps {
  title: string;
  subtitle?: string;
  image?: string;
  _path?: string;
}

export default function MeuComponente({
  title,
  subtitle,
  image,
  _path,
}: MeuComponenteProps) {
  const imageUrl = image ? buildAssetUrl(image) : undefined;

  return (
    <section
      className="meu-componente"
      {...getEditorProps({
        resource: _path,
        type: "component",
        model: MODEL_ID,
        label: "Meu Componente",
      })}
    >
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
      {imageUrl && <img src={imageUrl} alt={title} />}
    </section>
  );
}
```

### 5. Gerar o registry

Após criar os arquivos, rode:

```bash
npm run generate:registries
```

Ou reinicie o `npm run dev` — o `predev` executa o script automaticamente.

---

## Tipos de campos disponíveis (`definition.ts`)

| Tipo | Componente UE | Uso |
|---|---|---|
| `text` | `text` | Texto curto de uma linha |
| `textarea` | `textarea` | Texto longo |
| `richtext` | `richtext` | HTML rico (editor WYSIWYG) |
| `boolean` | `boolean` | Checkbox verdadeiro/falso |
| `number` | `number` | Campo numérico |
| `select` | `select` | Lista de opções únicas |
| `multiselect` | `multiselect` | Lista de opções múltiplas |
| `radio-group` | `radio-group` | Botões de rádio |
| `checkbox-group` | `checkbox-group` | Checkboxes múltiplos |
| `asset` | `reference` | Seletor de asset do DAM |
| `link` | `text` | Campo de URL/link |
| `date-time` | `date-time` | Seletor de data e hora |
| `multifield` | `container multi:true` | Lista repetível de campos |
| `aem-tag` | `aem-tag` | Seletor de tag do AEM |
| `fragment` | `aem-content-fragment` | Content Fragment |
| `experience-fragment` | `aem-experience-fragment` | Experience Fragment |

---

## Criando uma nova versão (v2)

Crie uma nova pasta `v2/` ao lado de `v1/`:

```
Hero/
├── v1/
│   ├── Hero.tsx
│   ├── definition.ts   ← version: "v1"
│   └── mapper.ts
└── v2/
    ├── Hero.tsx
    ├── definition.ts   ← version: "v2", mesmo modelId
    └── mapper.ts
```

O script de registry gera entradas separadas para cada versão. O modelo do UE (`model-definition`) mescla os campos das versões e injeta um campo `select` de versão automaticamente.

---

## Regras de nomenclatura

- `name` em `definition.ts`: **kebab-case** (`meu-componente`, não `MeuComponente`)
- `group`: **kebab-case com `/` permitido** (`html/_shared`, `html/corporate`)
- `modelId`: formato `{group-normalizado}--{name}` (ex: `html-shared--hero`)
- Pasta do componente: **PascalCase** (ex: `MeuComponente/`)
- Arquivo `.tsx`: **PascalCase** (ex: `MeuComponente.tsx`)

O script de registry valida essas regras e lança erro se violadas.

---

## O que o script gera

`src/common/generated/registry/index.ts` — um `Map<QualifiedComponentKey, RegistryEntry>` onde a chave é `{group}/{name}@{version}`:

```ts
componentRegistry.set("html/_shared/hero@v1", {
  definition: { ... },
  load: () => import("@/frontend/components/html/common/sections/Hero/v1/Hero"),
  loadMapper: () => import("@/frontend/components/html/common/sections/Hero/v1/mapper"),
});
```

**Nunca edite esse arquivo manualmente.**
