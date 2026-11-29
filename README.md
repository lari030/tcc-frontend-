# Front-end — Gestão de TCCs (React)

Front-end em **React** que consome a API Django REST do projeto de gestão de TCCs.



## Como executar

1. Suba o backend (`python manage.py runserver`, em http://127.0.0.1:8000).
2. Neste projeto:

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

Se o backend estiver em outro endereço, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

## Requisitos do trabalho

| Requisito | Onde está |
|---|---|
| Listagem e busca de entidades | `pages/EntityPage.jsx` (alunos, professores, cursos, departamentos, unidades) e `pages/TccList.jsx` |
| Cadastro de TCCs | `pages/TccForm.jsx` (POST) |
| Alterar status | Select na linha de cada TCC em `TccList.jsx` (PATCH) e campo no formulário |
| Upload de PDF | `TccForm.jsx` (FormData, validação de tipo e tamanho) e link "Abrir PDF" na listagem |
| Dashboard de estatísticas | `pages/Dashboard.jsx` (gráficos com Recharts) |
| Interface / UX | Estados de carregando, erro e vazio; mensagens de validação do servidor; layout responsivo |

## Estrutura

```
src/
  api.js            comunicação com a API (fetch)
  hooks.js          useFetch e useDebounce
  constants.js      status, tipos, semestres e configuração das listagens
  App.jsx           menu lateral e rotas
  components/       StatusBadge, Pagination, State
  pages/            Dashboard, TccList, TccForm, EntityPage
```

## Fluxo de dados (para a apresentação)

- `api.js` centraliza as chamadas; os componentes nunca usam `fetch` direto.
- `useFetch` carrega os dados e controla `loading` / `error`.
- Busca com `?search=` é feita pela API (TCCs, alunos, professores); nos demais cadastros o filtro é feito no front.
- O upload usa `FormData`; o navegador define o `multipart/form-data` automaticamente.
- Erros de validação do DRF (`{campo: ["mensagem"]}`) aparecem abaixo de cada campo do formulário.
