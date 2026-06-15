# 07 — Usando assets do DAM

## Como funciona

O DAM (Digital Asset Management) do AEM armazena imagens, vídeos e outros arquivos em `/content/dam/`. O portal consome esses assets via URLs públicas do AEM Author (local) ou Publish (produção).

---

## Função `buildAssetUrl`

A função central para URLs de assets está em `src/server/cms/index.ts`:

```ts
import { buildAssetUrl } from "@/server/cms";

const imageUrl = image ? buildAssetUrl(image) : undefined;
```

**O que ela faz:**

- Recebe o path DAM relativo: `/content/dam/bradesco/imagens/banner.jpg`
- Retorna a URL completa: `http://localhost:4502/content/dam/bradesco/imagens/banner.jpg`
- Em produção, usa `NEXT_PUBLIC_AEM_HOST` (ou a URL do Publish configurado)

---

## Campo de asset em `definition.ts`

Use o tipo `asset` para campos que selecionam arquivos do DAM:

```ts
{
  name: "image",
  label: "Imagem",
  type: "asset",
  filter: {
    mimeTypes: ["image/png", "image/jpeg", "image/webp"],
    path: "/content/dam/bradesco",   // limita o picker a essa pasta
  },
}
```

No painel do UE, esse campo abre o Asset Finder do AEM.

---

## Usando o asset no componente React

```tsx
import { buildAssetUrl } from "@/server/cms";

interface BannerProps {
  image?: string;   // path DAM: /content/dam/bradesco/banner.jpg
  title: string;
  _path?: string;
}

export default function Banner({ image, title, _path }: BannerProps) {
  const imageUrl = image ? buildAssetUrl(image) : undefined;

  return (
    <section>
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          style={{ width: "100%", height: "auto" }}
        />
      )}
      <h2>{title}</h2>
    </section>
  );
}
```

---

## Usando `next/image` (recomendado para produção)

Para otimização automática de imagens, use o componente `Image` do Next.js:

```tsx
import Image from "next/image";
import { buildAssetUrl } from "@/server/cms";

export default function Banner({ image, title }: BannerProps) {
  const imageUrl = image ? buildAssetUrl(image) : null;

  return (
    <section style={{ position: "relative", width: "100%", height: "400px" }}>
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={title}
          fill
          style={{ objectFit: "cover" }}
          sizes="100vw"
        />
      )}
    </section>
  );
}
```

> **Importante:** Para usar `next/image` com o AEM local, o hostname deve estar configurado em `next.config.ts`:
>
> ```ts
> images: {
>   remotePatterns: [
>     { protocol: 'http', hostname: 'localhost', port: '4502' }
>   ]
> }
> ```
>
> Para o AEM na nuvem (AEMaaCS), adicione o hostname do Publish:
> ```ts
> { protocol: 'https', hostname: 'publish-pXXXXX-eYYYYY.adobeaemcloud.com' }
> ```

---

## Renditions (tamanhos otimizados)

O AEM gera renditions automáticas dos assets. Para usar uma rendition específica:

```ts
const thumbnailUrl = image
  ? buildAssetUrl(image.replace(/\.[^.]+$/, "") + "/_jcr_content/renditions/cq5dam.thumbnail.319.319.png")
  : undefined;
```

Renditions padrão geradas pelo AEM:

| Rendition | Dimensão |
|---|---|
| `cq5dam.thumbnail.48.48.png` | 48×48 |
| `cq5dam.thumbnail.140.100.png` | 140×100 |
| `cq5dam.thumbnail.319.319.png` | 319×319 |
| `cq5dam.web.1280.1280.jpeg` | 1280×1280 |

---

## Campo de imagem com background CSS

Para usar como `background-image`:

```tsx
export default function Hero({ image, title }: HeroProps) {
  const imageUrl = image ? buildAssetUrl(image) : undefined;

  return (
    <section
      style={{
        backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundColor: imageUrl ? undefined : "#1a1a2e",
        minHeight: "400px",
      }}
    >
      <h1>{title}</h1>
    </section>
  );
}
```

---

## Variável de ambiente `NEXT_PUBLIC_AEM_HOST`

A função `buildAssetUrl` usa `NEXT_PUBLIC_AEM_HOST` no lado client e `AEM_HOST` no servidor:

```env
# Local
AEM_HOST=http://localhost:4502
NEXT_PUBLIC_AEM_HOST=http://localhost:4502

# Produção (AEMaaCS)
AEM_HOST=https://author-pXXXXX-eYYYYY.adobeaemcloud.com
NEXT_PUBLIC_AEM_HOST=https://publish-pXXXXX-eYYYYY.adobeaemcloud.com
```

> Em produção, os assets devem ser servidos pelo **Publish** (URL pública), não pelo Author.

---

## Proxy de assets do DAM (opcional)

Se precisar proxiar assets pelo portal (para esconder a URL do AEM do usuário final), crie uma route em `src/app/api/content/route.ts`:

```ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const assetPath = searchParams.get("path");
  if (!assetPath) return new Response("Not found", { status: 404 });

  const aemUrl = `${process.env.AEM_HOST}${assetPath}`;
  const response = await fetch(aemUrl, {
    headers: { Authorization: await getAuthHeader() },
  });

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
```

E ajuste `buildAssetUrl` para usar `/api/content?path={damPath}` em vez da URL direta do AEM.

---

## Fazendo upload de assets

1. No AEM Author, acesse `http://localhost:4502/assets.html/content/dam`
2. Clique em **Create → Files** para upload manual
3. Ou use o Asset Finder diretamente no UE (ao editar um campo `asset`)
4. O path resultante no JCR será `/content/dam/{caminho}/{arquivo}.{ext}`
