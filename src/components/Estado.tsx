export function Estado({ q, vacio }: { q: { loading: boolean; error?: string; data?: unknown }; vacio?: string }) {
  if (q.loading) return <p>Cargando…</p>;
  if (q.error) return <p role="alert" className="text-red-700">No se pudo cargar: {q.error}</p>;
  if (vacio && Array.isArray(q.data) && q.data.length === 0) return <p>{vacio}</p>;
  return null;
}
