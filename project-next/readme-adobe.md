# Configuração AEM (sem Java)

Guia de como configurar o AEM local na porta 4502 para funcionar com o Next.js e Universal Editor.

---

## O que fizemos no CRXDE Lite

Acesse: http://localhost:4502/crx/de/index.jsp

### Estrutura criada:

```
/content/
└── bradesco-clone/              (sling:Folder)
    └── html/                    (sling:Folder)
        └── home/                (cq:Page)
            └── jcr:content/     (nt:unstructured)
                ├── sling:resourceType = "wcm/foundation/components/page"
                └── jcr:title = "Home"
```

---

## O que é cada coisa

### `bradesco-clone` (sling:Folder)
- **O que é**: Pasta raiz do seu site
- **Tipo**: `sling:Folder` - container genérico no JCR
- **Por quê**: Organiza todo conteúdo do projeto separado de outros sites

### `html` (sling:Folder)
- **O que é**: Subpasta para organizar páginas HTML
- **Tipo**: `sling:Folder`
- **Por quê**: No ToStudy, as páginas ficam em `/content/portal-banco-bradesco/html/`. Seguimos o mesmo padrão.

### `home` (cq:Page)
- **O que é**: A página em si
- **Tipo**: `cq:Page` - tipo especial do AEM que representa uma página web
- **Por quê**: O AEM reconhece como página renderizável, aparece no Sites Console

### `jcr:content` (nt:unstructured)
- **O que é**: Nó que guarda todas as propriedades/conteúdo da página
- **Tipo**: `nt:unstructured` - nó flexível sem schema rígido
- **Por quê**: Todo componente/página no AEM tem um `jcr:content` com suas configs

### Propriedades do `jcr:content`

#### `sling:resourceType` (String)
- **Valor**: `wcm/foundation/components/page`
- **O que faz**: Diz ao AEM qual componente usar pra renderizar
- `wcm/foundation/components/page` é o componente básico de página do AEM

#### `jcr:title` (String)
- **Valor**: `Home`
- **O que faz**: Título da página (aparece no navegador, SEO, etc.)

---

## Como testar

### 1. Ver se a página existe no AEM
Acesse no navegador:
```
http://localhost:4502/content/bradesco-clone/html/home.html
```

Deve mostrar uma página em branco ou com conteúdo básico.

### 2. Ver o JSON (Sling Exporter)
```
http://localhost:4502/content/bradesco-clone/html/home.model.json
```

Ou se der 404:
```
http://localhost:4502/content/bradesco-clone/html/home.json
```

Deve retornar JSON com as propriedades da página.

### 3. Ver pelo Next.js
Com o Next rodando (`npm run dev`):
```
http://localhost:3000/html/home
```

Deve mostrar o JSON da página renderizado pelo React.

---

## Configurar CORS (se der erro de permissão)

Se o Next.js não conseguir acessar o AEM:

1. Acesse: http://localhost:4502/system/console/configMgr
2. Procure: **Adobe Granite Cross-Origin Resource Sharing Policy**
3. Clique em **+** pra adicionar config
4. Preencha:
   - **Allowed Origins**: `http://localhost:3000`
   - **Allowed Methods**: `GET, POST, PUT, DELETE, OPTIONS`
   - **Supports Credentials**: ✅ (marcado)
5. Salva

---

## Próximo passo: Adicionar componentes

Agora que a página existe, você pode:

1. **Adicionar componentes no AEM** (via CRXDE ou Sites Console)
2. **Criar componentes React** no Next.js que correspondam
3. **Conectar via Universal Editor** para editar visualmente

### Estrutura de componente no AEM:
```
jcr:content/
└── root/                    (container principal)
    └── section1/            (componente)
        ├── sling:resourceType = "bradesco-clone/components/hero"
        ├── title = "Meu Título"
        └── subtitle = "Meu Subtítulo"
```

---

## Resumo

| O que | Onde | Tipo | Função |
|-------|------|------|--------|
| Site | `/content/bradesco-clone` | sling:Folder | Raiz do projeto |
| Pasta | `/content/bradesco-clone/html` | sling:Folder | Organiza páginas |
| Página | `/content/bradesco-clone/html/home` | cq:Page | Página web |
| Conteúdo | `jcr:content` | nt:unstructured | Propriedades da página |
| Componente | `sling:resourceType` | String | Define como renderizar |
| Título | `jcr:title` | String | Título da página |
