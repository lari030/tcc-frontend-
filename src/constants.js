// Valores iguais aos do backend (core/models.py)
export const STATUS = {
  0: { label: 'Em Elaboração', color: '#b7791f' },
  1: { label: 'Enviado', color: '#2b6cb0' },
  2: { label: 'Aprovado', color: '#2f855a' },
  3: { label: 'Reprovado', color: '#c53030' },
};

export const TIPOS = [
  ['MONOGRAFIA', 'Monografia'],
  ['RELATORIO_ESTAGIO', 'Relatório de Estágio'],
  ['RELATORIO_TECNICO', 'Relatório Técnico'],
  ['ARTIGO', 'Artigo'],
];

export const IDIOMAS = [
  ['PT', 'Português'],
  ['EN', 'Inglês'],
];

export const SEMESTRES = [
  '2020/1', '2020/2', '2021/1', '2021/2', '2022/1', '2022/2', '2023/1',
  '2023/2', '2024/1', '2024/2', '2025/1', '2025/2', '2026/1',
];

// Configuração das telas de listagem (alunos, professores, cursos...)
// relations: campos que são IDs e precisam virar nome (busca a lista relacionada)
// serverSearch: true quando a API tem ?search= para essa entidade
export const ENTITIES = {
  alunos: {
    title: 'Alunos',
    path: 'alunos',
    serverSearch: true,
    relations: { curso: 'cursos' },
    columns: [
      { label: 'Nome', render: (r) => r.nome },
      { label: 'Matrícula', render: (r) => r.matricula },
      { label: 'Curso', render: (r, maps) => maps.curso?.[r.curso] ?? '—' },
    ],
  },
  professores: {
    title: 'Professores',
    path: 'professores',
    serverSearch: true,
    relations: { departamento: 'departamentos' },
    columns: [
      { label: 'Nome', render: (r) => r.nome },
      { label: 'Departamento', render: (r, maps) => maps.departamento?.[r.departamento] ?? '—' },
    ],
  },
  cursos: {
    title: 'Cursos',
    path: 'cursos',
    columns: [
      { label: 'Nome', render: (r) => r.nome },
      { label: 'Sigla', render: (r) => r.sigla },
      { label: 'Código', render: (r) => r.codigo },
    ],
  },
  departamentos: {
    title: 'Departamentos',
    path: 'departamentos',
    relations: { unidade_academica: 'unidades-academicas' },
    columns: [
      { label: 'Nome', render: (r) => r.nome },
      { label: 'Sigla', render: (r) => r.sigla },
      { label: 'Unidade acadêmica', render: (r, maps) => maps.unidade_academica?.[r.unidade_academica] ?? '—' },
    ],
  },
  'unidades-academicas': {
    title: 'Unidades acadêmicas',
    path: 'unidades-academicas',
    columns: [
      { label: 'Nome', render: (r) => r.nome },
      { label: 'Sigla', render: (r) => r.sigla },
    ],
  },
};
