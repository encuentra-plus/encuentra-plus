import * as social from '../services/social';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { fecha } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { useQuery } from '../hooks/useQuery';

type Autor = { full_name: string } | null;
type Comentario = { id: number; parent_id: number | null; author_id: string; body: string; profiles: Autor };
type Post = { id: number; author_id: string; title: string; body: string; hidden: boolean; created_at: string; profiles: Autor; comments: Comentario[] };

export default function Muro({ kind }: { kind: 'publicacion' | 'consulta' }) {
  const { uid, admin } = useAuth();
  const q = useQuery<Post[]>(() => social.publicaciones(kind), [kind, uid]);

  const responder = (post: number, parent: number | null) => <Form button={parent ? 'Responder' : 'Comentar'} onSave={async d => {
    const { error } = await social.comentar(post, parent, d.body);
    if (!error) q.reload();
    return error;
  }}><input name="body" required maxLength={1000} aria-label="Comentario" placeholder="Escribe aquí" /></Form>;

  const borrar = async (tabla: 'posts' | 'comments', id: number) => {
    if (!confirm('¿Eliminar?')) return;
    const { error } = await social.borrar(tabla, id);
    error ? alert(error.message) : q.reload();
  };

  return <>
    <h1>{kind === 'consulta' ? 'Comunidad de consultas' : 'Mercado de publicaciones'}</h1>
    {uid ? <Form button="Publicar" onSave={async d => {
      const { error } = await social.publicar(kind, d.title, d.body);
      if (!error) q.reload();
      return error;
    }}>
      <input name="title" required minLength={3} maxLength={120} placeholder={kind === 'consulta' ? '¿Qué quieres preguntar?' : '¿Qué vendes o buscas?'} />
      <textarea name="body" required maxLength={2000} placeholder="Detalles" />
    </Form> : <p><Link className="underline" to="/ingresar">Ingresa</Link> para publicar.</p>}
    <Estado q={q} vacio="Todavía no hay publicaciones." />
    {q.data?.map(p => <article key={p.id} className="caja">
      <h3>{p.title}{p.hidden && ' (oculta)'}</h3>
      <small><Link to={`/perfil/${p.author_id}`}>{p.profiles?.full_name}</Link> · {fecha(p.created_at)}</small>
      <p className="my-2 whitespace-pre-line">{p.body}</p>
      {uid === p.author_id && !p.hidden && <button className="btn2" onClick={() => borrar('posts', p.id)}>Eliminar</button>}
      {uid && uid !== p.author_id && <details><summary>Reportar</summary><Form button="Enviar reporte" onSave={async d => (await social.reportar('post', String(p.id), d.reason)).error}><input name="reason" required minLength={5} maxLength={500} placeholder="Motivo" /></Form></details>}
      <details><summary>{p.comments.length} comentarios</summary>
        {p.comments.filter(c => !c.parent_id).map(c => <div key={c.id} className="border-t border-tinta/10 py-2">
          <p><b>{c.profiles?.full_name}:</b> {c.body}</p>
          {p.comments.filter(r => r.parent_id === c.id).map(r => <p key={r.id} className="ml-4">↳ <b>{r.profiles?.full_name}:</b> {r.body}
            {(uid === r.author_id || admin) && <button className="btn2 ml-2" onClick={() => borrar('comments', r.id)}>Eliminar</button>}</p>)}
          {(uid === c.author_id || admin) && <button className="btn2" onClick={() => borrar('comments', c.id)}>Eliminar</button>}
          {uid && <details><summary>Responder</summary>{responder(p.id, c.id)}</details>}
        </div>)}
        {uid && responder(p.id, null)}
      </details>
    </article>)}
  </>;
}
