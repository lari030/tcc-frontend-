import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import TccList from './pages/TccList.jsx';
import TccForm from './pages/TccForm.jsx';
import EntityPage from './pages/EntityPage.jsx';
import { ENTITIES } from './constants.js';

const link = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

const ICONS = {
  dashboard: '📊',
  tccs: '📚',
  novo: '➕',
  alunos: '🎓',
  professores: '👨‍🏫',
  cursos: '📖',
  departamentos: '🏛️',
  'unidades-academicas': '🏫',
};
const Icon = ({ name }) => <span className="nav-icon" aria-hidden="true">{ICONS[name] || '📁'}</span>;

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand-wrap">
          <span className="brand-logo" aria-hidden="true">🎓</span>
          <h1 className="brand">Gestão de TCCs</h1>
        </div>
        <nav aria-label="Navegação principal">
          <NavLink to="/" end className={link}><Icon name="dashboard" />Dashboard</NavLink>
          <NavLink to="/tccs" end className={link}><Icon name="tccs" />TCCs</NavLink>
          <NavLink to="/tccs/novo" className={link}><Icon name="novo" />Cadastrar TCC</NavLink>
          <p className="nav-group">Cadastros</p>
          {Object.entries(ENTITIES).map(([key, cfg]) => (
            <NavLink key={key} to={`/${key}`} className={link}><Icon name={key} />{cfg.title}</NavLink>
          ))}
        </nav>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tccs" element={<TccList />} />
          <Route path="/tccs/novo" element={<TccForm />} />
          <Route path="/tccs/:id/editar" element={<TccForm />} />
          {Object.entries(ENTITIES).map(([key, cfg]) => (
            <Route key={key} path={`/${key}`} element={<EntityPage key={key} config={cfg} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
