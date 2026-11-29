import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getList, sendJson, toMap } from '../api.js';
import { useDebounce, useFetch } from '../hooks.js';
import { STATUS, TIPOS } from '../constants.js';
import Pagination from '../components/Pagination.jsx';
import { Empty, ErrorMessage, Loading } from '../components/State.jsx';

const PER_PAGE = 10;
const tipoNome = Object.fromEntries(TIPOS);

export default function TccList() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState(null);
  const search = useDebounce(query);

  // Busca por título/resumo é feita pela API (?search=)
  const tccs = useFetch(() => getList('/tccs/', search ? { search } : undefined), [search]);

  const people = useFetch(async () => {
    const [alunos, professores] = await Promise.all([getList('/alunos/'), getList('/professores/')]);
    return { alunos: toMap(alunos), professores: toMap(professores) };
  }, []);

  // Altera só o status (PATCH parcial) sem mexer no resto do TCC
  async function changeStatus(tcc, status) {
    try {
      const updated = await sendJson('PATCH', `/tccs/${tcc.id}/`, { status });
      tccs.setData((list) => list.map((t) => (t.id === tcc.id ? updated : t)));
      setNotice({ type: 'ok', text: `Status de “${tcc.titulo}” alterado para ${updated.status_display}.` });
    } catch {
      setNotice({ type: 'error', text: 'Não foi possível alterar o status. Tente novamente.' });
    }
  }

  const list = (tccs.data || []).filter((t) => !statusFilter || t.status === statusFilter);
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section>
      <header className="page-header">
        <h2>TCCs</h2>
        <Link className="btn primary" to="/tccs/novo">Cadastrar TCC</Link>
      </header>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar por título ou resumo"
          aria-label="Buscar TCC"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
        />
        <select
          aria-label="Filtrar por status"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS).map(([value, s]) => <option key={value} value={value}>{s.label}</option>)}
        </select>
        <span className="muted">{list.length} TCC(s)</span>
      </div>

      {notice && <p className={`notice ${notice.type}`} role="status">{notice.text}</p>}
      {tccs.error && <ErrorMessage />}
      {tccs.loading && !tccs.data && <Loading />}
      {tccs.data && list.length === 0 && <Empty>Nenhum TCC encontrado. Tente outro termo ou limpe o filtro de status.</Empty>}

      {list.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Aluno</th>
                <th>Orientador</th>
                <th>Semestre</th>
                <th>Status</th>
                <th>PDF</th>
                <th><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.titulo}</strong>
                    <div className="muted small">{tipoNome[t.tipo]} · {t.idioma}</div>
                  </td>
                  <td>{people.data?.alunos[t.aluno] ?? '…'}</td>
                  <td>{people.data?.professores[t.orientador] ?? '…'}</td>
                  <td>{t.semestre_letivo_defesa || '—'}</td>
                  <td>
                    <select
                      className="status-select"
                      style={{ '--c': STATUS[t.status]?.color }}
                      aria-label={`Status de ${t.titulo}`}
                      value={t.status}
                      onChange={(e) => changeStatus(t, e.target.value)}
                    >
                      {Object.entries(STATUS).map(([value, s]) => <option key={value} value={value}>{s.label}</option>)}
                    </select>
                  </td>
                  <td>
                    {t.arquivo
                      ? <a href={t.arquivo} target="_blank" rel="noreferrer">Abrir PDF</a>
                      : <span className="muted">Sem arquivo</span>}
                  </td>
                  <td><Link to={`/tccs/${t.id}/editar`}>Editar</Link></td>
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
