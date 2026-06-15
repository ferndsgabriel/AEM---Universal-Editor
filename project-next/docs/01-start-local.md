# 01 — Rodando o projeto localmente

## Pré-requisitos

| Ferramenta | Versão mínima | Verificação |
|---|---|---|
| Node.js | 20 LTS | `node -v` |
| npm | 10+ | `npm -v` |
| AEM (Author local) | 6.5 ou AEMaaCS SDK | porta **4502** |

---

## 1. Instalar dependências

```bash
npm install
```

Isso instala `next`, `react`, `tsx`, `prettier`, `cross-env`, `typescript` e todos os types.

---

## 2. Configurar variáveis de ambiente

Copie `.env` e ajuste se necessário:

```env
AEM_HOST=http://localhost:4502
AEM_AUTH_USER=admin
AEM_AUTH_PASS=admin
NEXT_PUBLIC_AEM_HOST=http://localhost:4502
NEXT_PUBLIC_AEM_ENV=local

# UE rodando localmente (serviço ue-local):
NEXT_PUBLIC_UE_SERVICE=https://localhost:8001

# Para usar o UE da cloud (experience.adobe.com), comente a linha acima
```

> **Nunca versione o `.env` com credenciais reais.** Use `.env.local` para sobrescrever localmente.

---

## 3. Iniciar o projeto

```bash
npx next dev --experimental-https
```

O que acontece em ordem:

1. `predev` → `npm run generate:registries` — varre `src/frontend/components/**/definition.ts` e gera `src/common/generated/registry/index.ts`.
2. Next.js sobe na porta **3000** com TLS desabilitado (`NODE_TLS_REJECT_UNAUTHORIZED=0`) para aceitar o certificado autoassinado do serviço UE local.

Acesse: `http://localhost:3000`

---

## 4. Verificar funcionamento

- Abra `http://localhost:3000/html/corporate/home` (ajuste o path para uma página existente no AEM).
- A página deve renderizar os componentes.
- Se o UE estiver configurado, o painel de edição aparece ao abrir a URL pelo `experience.adobe.com`.

---

## 5. Scripts disponíveis

| Comando | O que faz |
|---|---|
| `npm run dev` | Gera registries + sobe Next.js em dev |
| `npm run build` | Gera registries + build de produção |
| `npm run generate:registries` | Apenas gera os arquivos de registry |

---

## Solução de problemas comuns

| Sintoma | Causa | Solução |
|---|---|---|
| `'tsx' is not recognized` | Dependências não instaladas | `npm install` |
| `401 / 403` ao buscar página | Credenciais AEM erradas | Verifique `AEM_AUTH_USER` / `AEM_AUTH_PASS` |
| Página retorna 404 | Path não existe no AEM | Crie a página no Author (veja `docs/03-create-pages.md`) |
| Componente não renderiza | Registry desatualizado | `npm run generate:registries` |
