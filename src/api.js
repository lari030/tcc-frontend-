// Toda a comunicação com o backend Django REST fica neste arquivo.
export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const err = new Error(`Erro ${res.status}`);
    err.status = res.status;
    try {
      err.data = await res.json(); // o DRF devolve { campo: ["mensagem"] }
    } catch {
      err.data = null;
    }
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

export function get(path, params) {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  return request(`${path}${query}`);
}

// Lista: aceita array simples (como o backend atual) ou paginado ({ results })
export async function getList(path, params) {
  const data = await get(path, params);
  return Array.isArray(data) ? data : data.results;
}

export function sendJson(method, path, body) {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// Para upload de arquivo: o navegador define o Content-Type (multipart) sozinho
export function sendForm(method, path, formData) {
  return request(path, { method, body: formData });
}

// [{id, nome}] -> { id: nome }
export const toMap = (list) => Object.fromEntries(list.map((item) => [item.id, item.nome]));

// Transforma o erro do DRF em { campo: "mensagem" }
export function parseErrors(err) {
  if (!err?.data || typeof err.data !== 'object') {
    return { _geral: 'Não foi possível salvar. Verifique a conexão com o servidor.' };
  }
  return Object.fromEntries(
    Object.entries(err.data).map(([campo, msgs]) => [campo, Array.isArray(msgs) ? msgs.join(' ') : String(msgs)])
  );
}
