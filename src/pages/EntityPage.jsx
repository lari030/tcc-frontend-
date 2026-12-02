import { useState } from 'react';
import { getList, toMap } from '../api.js';
import { useDebounce, useFetch } from '../hooks.js';
import Pagination from '../components/Pagination.jsx';
import { Empty, ErrorMessage, Loading } from '../components/State.jsx';

const PER_PAGE = 10;

// Tela genérica de listagem + busca, usada por alunos, professores, cursos etc.
export default function EntityPage({ config }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(query);

  // Se a API tem ?search=, busca no servidor. Senão, filtra aqui no front.
  const rows = useFetch(
    () => getList(`/${config.path}/`, config.serverSearch && search ? { search } : undefined),
    [config.path, config.serverSearch ? search : '']
  );

  // Carrega listas relacionadas (ex.: nome do curso de cada aluno)
  const maps = useFetch(async () => {
    const result = {};
    for (const [campo, path] of Object.entries(config.relations || {})) {
      result[campo] = toMap(await getList(`/${path}/`));
    }
    return result;
  }, [config.path]);

  let list = rows.data || [];
  if (!config.serverSearch && query) {
    const q = query.toLowerCase();
    list = list.filter((r) => Object.values(r).join(' ').toLowerCase().includes(q));
  }
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section>
      <header className="page-header">
        <div>
          <h2>{config.title}</h2>
          <p className="muted page-sub">Consulte e pesquise os registros cadastrados.</p>
        </div>
        <span className="count-pill">{list.length} registro(s)</span>
      </header>

      <div className="toolbar">
        <div className="search">
        <input
          type="search"
          placeholder={`Buscar em ${config.title.toLowerCase()}`}
          aria-label="Buscar"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        </div>
      </div>

      {rows.error && <ErrorMessage />}
      {rows.loading && !rows.data && <Loading />}
      {rows.data && list.length === 0 && <Empty />}

      {list.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{config.columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  {config.columns.map((c) => <td key={c.label}>{c.render(row, maps.data || {})}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={list.length} perPage={PER_PAGE} onChange={setPage} />
    </section>
  );
}
