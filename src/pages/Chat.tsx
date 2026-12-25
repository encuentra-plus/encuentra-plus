import * as social from '../services/social';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { useQuery } from '../hooks/useQuery';

type Conv = { id: number; user_a: string; a: { full_name: string }; b: { full_name: string } };
type Msg = { id: number; sender_id: string; body: string };

export default function Chat() {
  const { uid } = useAuth();
  const id = Number(useParams().id) || 0;
  const convs = useQuery<Conv[]>(social.conversaciones, [uid, id]);
  const msgs = useQuery<Msg[]>(() => social.mensajes(id), [id]);
  useEffect(() => {
    if (!id) return;
    return social.alInsertar('messages', `conversation_id=eq.${id}`, msgs.reload);
  }, [id]);
  return <>
    <h1>Chat privado</h1>
    <Estado q={convs} vacio="Para empezar, abre un producto y toca «Escribir al vendedor»." />
    <div className="flex gap-2 overflow-x-auto pb-2">{convs.data?.map(c => <Link key={c.id} to={`/chat/${c.id}`} className={c.id === id ? 'btn whitespace-nowrap' : 'btn2 whitespace-nowrap'}>{c.user_a === uid ? c.b.full_name : c.a.full_name}</Link>)}</div>
    {id > 0 && <>
      <div className="caja flex max-h-96 flex-col-reverse gap-2 overflow-y-auto">
        <Estado q={msgs} vacio="Escribe el primer mensaje." />
        {msgs.data?.map(m => <p key={m.id} className={`max-w-[80%] rounded-lg px-3 py-1 ${m.sender_id === uid ? 'self-end bg-hoja text-white' : 'self-start bg-papel'}`}>{m.body}</p>)}
      </div>
      <Form key={id} button="Enviar" onSave={async d => {
        const { error } = await social.enviarMensaje(id, d.body);
        if (!error) msgs.reload();
        return error;
      }}><input name="body" required maxLength={1000} aria-label="Mensaje" placeholder="Mensaje" autoComplete="off" /></Form>
    </>}
  </>;
}
