import * as servicio from '../services/admin';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { fecha, soles, type Product, type Profile } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { useQuery } from '../hooks/useQuery';

type Fila = Record<string, any>;
const TABS = ['Estadísticas', 'Usuarios', 'Productos', 'Publicaciones', 'Reportes', 'Campañas', 'Actividad'] as const;

/** Cada pestaña consulta solo lo suyo. Los permisos los aplica la base de datos. */
function Panel({ tab }: { tab: (typeof TABS)[number] }) {
  const { uid } = useAuth();
  const q = useQuery<any>(() => {
    if (tab === 'Estadísticas') return servicio.estadisticas();
    return servicio.listar(({ Usuarios: 'profiles', Productos: 'products', Publicaciones: 'posts', Reportes: 'reports', Campañas: 'campaigns', Actividad: 'activity' } as const)[tab]);
  }, [tab]);
  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; error ? alert(error.message) : q.reload(); };
  if (!q.data) return <Estado q={q} />;
  if (tab === 'Estadísticas') return <div className="grid grid-cols-2 gap-3">{Object.entries(q.data as Record<string, number>).map(([k, v]) => <div key={k} className="caja"><p className="font-display text-3xl font-extrabold">{v}</p>{k}</div>)}</div>;
  const filas = q.data as Fila[];
  const boton = (texto: string, accion: () => void) => <button className="btn2" onClick={accion}>{texto}</button>;
  return <>
    {tab === 'Campañas' && <Form button="Publicar campaña" onSave={async d => { const { error } = await servicio.crearCampana(d.title, d.body); if (!error) q.reload(); return error; }}>
      <input name="title" required minLength={3} maxLength={120} placeholder="Título" />
      <textarea name="body" required minLength={3} maxLength={1000} placeholder="Novedad" />
    </Form>}
    {!filas.length && <p>Sin registros.</p>}
    {filas.map(f => <div key={f.id} className="caja flex items-center justify-between gap-2">
      {tab === 'Usuarios' && <><span><Link to={`/perfil/${f.id}`}>{(f as Profile).full_name}</Link><small className="block">{f.account_type}{f.suspended && ' · suspendido'} · registrado el {fecha(f.created_at)}{f.zone && ` · ${f.zone}`}</small>
        <small className="block">{f.businesses ? `Negocio: ${f.businesses.name}${f.businesses.whatsapp ? ` · WhatsApp ${f.businesses.whatsapp}` : ''}${f.businesses.address ? ` · ${f.businesses.address}` : ''}` : 'Sin datos de negocio'}</small></span>
        {f.id !== uid && boton(f.suspended ? 'Activar' : 'Suspender', () => run(servicio.suspender(f.id, !f.suspended)))}</>}
      {tab === 'Productos' && <><span>{(f as Product).name}<small className="block">{soles(f.price)} · stock {f.stock}</small></span>
        {boton(f.hidden ? 'Mostrar' : 'Ocultar', () => run(servicio.ocultar('product', f.id, !f.hidden)))}</>}
      {tab === 'Publicaciones' && <><span>{f.title}<small className="block">{f.body}</small></span>
        {boton(f.hidden ? 'Mostrar' : 'Ocultar', () => run(servicio.ocultar('post', f.id, !f.hidden)))}</>}
      {tab === 'Reportes' && <><span>{f.reason}<small className="block">{f.target_type} #{f.target_id} · {f.status}</small></span>
        {f.status === 'pendiente' && boton('Resolver', () => run(servicio.resolverReporte(f.id)))}</>}
      {tab === 'Campañas' && <><span>{f.title}<small className="block">{f.active ? 'Visible' : 'Oculta'}</small></span><span className="flex gap-1">
        {boton(f.active ? 'Ocultar' : 'Mostrar', () => run(servicio.activarCampana(f.id, !f.active)))}
        {boton('Eliminar', () => { if (confirm('¿Eliminar campaña?')) run(servicio.borrarCampana(f.id)); })}</span></>}
      {tab === 'Actividad' && <span>{f.action} en {f.entity} #{f.entity_id}<small className="block">{fecha(f.created_at)}</small></span>}
    </div>)}
  </>;
}

export default function Admin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Estadísticas');
  return <>
    <h1>Panel administrativo</h1>
    <div className="mb-3 flex gap-2 overflow-x-auto">{TABS.map(t => <button key={t} className={t === tab ? 'btn whitespace-nowrap' : 'btn2 whitespace-nowrap'} onClick={() => setTab(t)}>{t}</button>)}</div>
    <Panel key={tab} tab={tab} />
  </>;
}
