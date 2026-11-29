import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { get, getList, parseErrors, sendForm } from '../api.js';
import { useFetch } from '../hooks.js';
import { IDIOMAS, SEMESTRES, STATUS, TIPOS } from '../constants.js';
import { ErrorMessage, Loading } from '../components/State.jsx';

const EMPTY = {
  titulo: '', resumo: '', palavras_chave: '',
  tipo: 'MONOGRAFIA', idioma: 'PT',
  aluno: '', orientador: '', coorientador: '',
  presidente: '', primeiro_membro: '', segundo_membro: '',
  semestre_letivo_defesa: '', status: '0',
};
const MAX_MB = 20;

function Field({ label, error, children, wide }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

// Serve para cadastrar (POST) e editar (PATCH), conforme exista :id na rota
export default function TccForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const options = useFetch(async () => {
    const [alunos, professores] = await Promise.all([getList('/alunos/'), getList('/professores/')]);
    return { alunos, professores };
  }, []);
  const tcc = useFetch(() => (id ? get(`/tccs/${id}/`) : Promise.resolve(null)), [id]);

  // Ao editar, preenche o formulário com os dados do TCC
  useEffect(() => {
    if (tcc.data) {
      setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, tcc.data[k] ?? ''])));
    }
  }, [tcc.data]);

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  function chooseFile(e) {
    const chosen = e.target.files[0];
    setErrors((er) => ({ ...er, arquivo: undefined }));
    if (!chosen) return setFile(null);
    if (!chosen.name.toLowerCase().endsWith('.pdf')) {
      setErrors((er) => ({ ...er, arquivo: 'Escolha um arquivo no formato PDF.' }));
      e.target.value = '';
      return setFile(null);
    }
    if (chosen.size > MAX_MB * 1024 * 1024) {
      setErrors((er) => ({ ...er, arquivo: `O PDF deve ter no máximo ${MAX_MB} MB.` }));
      e.target.value = '';
      return setFile(null);
    }
    setFile(chosen);
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    // Arquivo exige FormData (multipart), não JSON
    const body = new FormData();
    Object.entries(form).forEach(([campo, valor]) => body.append(campo, valor));
    if (file) body.append('arquivo', file);
    try {
      await (id ? sendForm('PATCH', `/tccs/${id}/`, body) : sendForm('POST', '/tccs/', body));
      navigate('/tccs');
    } catch (err) {
      setErrors(parseErrors(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  if (options.error || tcc.error) return <ErrorMessage />;
  if (options.loading || tcc.loading) return <Loading />;

  const { alunos, professores } = options.data;
  const profSelect = (campo, required = true) => (
    <select value={form[campo]} onChange={set(campo)} required={required}>
      <option value="">{required ? 'Selecione' : 'Nenhum'}</option>
      {professores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
    </select>
  );

  return (
    <section>
      <header className="page-header">
        <h2>{id ? 'Editar TCC' : 'Cadastrar TCC'}</h2>
      </header>

      {Object.keys(errors).length > 0 && (
        <div className="notice error" role="alert">
          Corrija os campos destacados e salve novamente.
          {errors._geral && <div>{errors._geral}</div>}
        </div>
      )}

      <form className="form" onSubmit={submit}>
        <Field label="Título" error={errors.titulo} wide>
          <input value={form.titulo} onChange={set('titulo')} maxLength={255} required />
        </Field>
        <Field label="Resumo" error={errors.resumo} wide>
          <textarea rows={5} value={form.resumo} onChange={set('resumo')} required />
        </Field>
        <Field label="Palavras-chave (separadas por vírgula)" error={errors.palavras_chave} wide>
          <input value={form.palavras_chave} onChange={set('palavras_chave')} maxLength={255} required />
        </Field>

        <Field label="Tipo" error={errors.tipo}>
          <select value={form.tipo} onChange={set('tipo')}>
            {TIPOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Idioma" error={errors.idioma}>
          <select value={form.idioma} onChange={set('idioma')}>
            {IDIOMAS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>

        <Field label="Aluno" error={errors.aluno} wide>
          <select value={form.aluno} onChange={set('aluno')} required>
            <option value="">Selecione</option>
            {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.matricula})</option>)}
          </select>
        </Field>
        <Field label="Orientador" error={errors.orientador}>{profSelect('orientador')}</Field>
        <Field label="Coorientador (opcional)" error={errors.coorientador}>{profSelect('coorientador', false)}</Field>
        <Field label="Presidente da banca" error={errors.presidente}>{profSelect('presidente')}</Field>
        <Field label="Primeiro membro da banca" error={errors.primeiro_membro}>{profSelect('primeiro_membro')}</Field>
        <Field label="Segundo membro da banca" error={errors.segundo_membro}>{profSelect('segundo_membro')}</Field>

        <Field label="Semestre da defesa" error={errors.semestre_letivo_defesa}>
          <select value={form.semestre_letivo_defesa} onChange={set('semestre_letivo_defesa')}>
            <option value="">Ainda não definido</option>
            {SEMESTRES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Status" error={errors.status}>
          <select value={form.status} onChange={set('status')}>
            {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
          </select>
        </Field>

        <Field label="Arquivo do trabalho (PDF)" error={errors.arquivo} wide>
          <input type="file" accept="application/pdf,.pdf" onChange={chooseFile} />
          {file && <small className="muted">Selecionado: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</small>}
          {!file && tcc.data?.arquivo && (
            <small>
              Arquivo atual: <a href={tcc.data.arquivo} target="_blank" rel="noreferrer">abrir PDF</a>. Envie outro para substituir.
            </small>
          )}
        </Field>

        <div className="form-actions wide">
          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar TCC'}
          </button>
          <Link className="btn" to="/tccs">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}
