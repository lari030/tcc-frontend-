import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { get } from '../api.js';
import { useFetch } from '../hooks.js';
import { STATUS } from '../constants.js';
import { ErrorMessage, Loading } from '../components/State.jsx';

const GREEN = '#2f6f4e';
const statusColor = Object.fromEntries(Object.values(STATUS).map((s) => [s.label, s.color]));

// { "Aprovado": 3 } -> [{ name: "Aprovado", total: 3 }]
const toData = (obj = {}) => Object.entries(obj).map(([name, total]) => ({ name, total }));
const byTotal = (data, n) => [...data].sort((a, b) => b.total - a.total).slice(0, n);

function Card({ title, children }) {
  return (
    <figure className="chart-card">
      <figcaption>{title}</figcaption>
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </figure>
  );
}

// width/height são injetados pelo ResponsiveContainer e precisam ir para o BarChart
function SimpleBar({ data, horizontal, width, height }) {
  return (
    <BarChart width={width} height={height} data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ left: horizontal ? 20 : 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#dde2dc" />
      {horizontal ? (
        <>
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
        </>
      ) : (
        <>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} />
        </>
      )}
      <Tooltip />
      <Bar dataKey="total" name="TCCs" fill={GREEN} radius={2} />
    </BarChart>
  );
}

export default function Dashboard() {
  const { data, loading, error } = useFetch(() => get('/tccs/estatisticas/'), []);

  if (error) return <ErrorMessage />;
  if (loading) return <Loading />;

  const status = toData(data.por_status);
  const semestre = toData(data.por_semestre).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section>
      <header className="page-header">
        <h2>Dashboard</h2>
        <p className="muted">{data.total_geral} TCCs cadastrados</p>
      </header>

      <div className="charts">
        <Card title="TCCs por status">
          <PieChart>
            <Pie data={status} dataKey="total" nameKey="name" innerRadius={55} outerRadius={95} label>
              {status.map((s) => <Cell key={s.name} fill={statusColor[s.name] || GREEN} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </Card>

        <Card title="TCCs por tipo"><SimpleBar data={toData(data.por_tipo)} /></Card>
        <Card title="TCCs por semestre de defesa"><SimpleBar data={semestre} /></Card>
        <Card title="TCCs por curso"><SimpleBar data={toData(data.por_curso)} /></Card>
        <Card title="Orientadores com mais TCCs"><SimpleBar data={byTotal(toData(data.por_orientador), 8)} horizontal /></Card>
        <Card title="TCCs por departamento"><SimpleBar data={toData(data.por_departamento)} horizontal /></Card>
      </div>
    </section>
  );
}
