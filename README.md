# Front-end — Gestão de TCCs (React)

Front-end em **React** que consome a API Django REST do projeto de gestão de TCCs.

**Disciplina:** GAC116 - Programação Web
**Integrantes:** Larissa Rocha, Gabriela Ribeiro 

## Backend utilizado

Este front-end consome a API Django REST Framework do repositório:
https://github.com/ufla-prog-web/projeto-gestao-tccs

## Como executar

### 1. Backend

Clone o repositório do backend e, dentro da pasta dele, rode:

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python load.py
python manage.py runserver
```

No Linux ou Mac, use `source venv/bin/activate` no lugar de `venv\Scripts\activate`.

A API ficará em http://127.0.0.1:8000/api/.

### 2. Front-end

Em outro terminal, na pasta deste projeto:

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
