// Mensagens de carregamento, erro e lista vazia
export function Loading() {
  return <p className="state loading">Carregando…</p>;
}

export function ErrorMessage() {
  return (
    <p className="state error" role="alert">
      Não foi possível carregar os dados. Confira se o backend está rodando em http://127.0.0.1:8000.
    </p>
  );
}

export function Empty({ children = 'Nenhum resultado encontrado.' }) {
  return <p className="state">{children}</p>;
}
