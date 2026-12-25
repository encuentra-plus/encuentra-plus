import * as cuenta from '../services/cuenta';
import * as productos from '../services/productos';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth';
import type { Product, Profile } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { Productos } from '../components/Productos';
import { useQuery } from '../hooks/useQuery';

type Negocio = { name: string; description: string | null; address: string | null; hours: string | null; whatsapp: string | null };

export function Ingresar() {
  const { uid } = useAuth();
  const [modo, setModo] = useState<'entrar' | 'registro' | 'recuperar'>('entrar');
  const [aviso, setAviso] = useState('');
  if (uid) return <Navigate to="/" replace />;
  return <>
    <h1>{modo === 'entrar' ? 'Ingresar' : modo === 'registro' ? 'Crear cuenta' : 'Recuperar contraseña'}</h1>
    <Form key={modo} reset={modo !== 'entrar'} button={modo === 'entrar' ? 'Ingresar' : modo === 'registro' ? 'Registrarme' : 'Enviar enlace'} onSave={async (d, fd) => {
      const password = String(fd.get('password') ?? '');
      if (modo === 'entrar') return (await cuenta.ingresar(d.email, password)).error;
      if (modo === 'recuperar') {
        const { error } = await cuenta.recuperar(d.email);
        if (!error) setAviso('Revisa tu correo.');
        return error;
      }
      const { data, error } = await cuenta.registrar(d.email, password, d.full_name, d.account_type);
      if (!error && !data.session) setAviso('Te enviamos un correo para confirmar tu cuenta.');
      return error;
    }}>
      {modo === 'registro' && <>
        <input name="full_name" required minLength={2} maxLength={80} placeholder="Tu nombre o el de tu negocio" />
        <select name="account_type" aria-label="Tipo de cuenta"><option value="comprador">Quiero comprar</option><option value="vendedor">Quiero vender</option><option value="negocio">Tengo un negocio</option></select>
      </>}
      <input name="email" type="email" required placeholder="Correo" autoComplete="email" />
      {modo !== 'recuperar' && <input name="password" type="password" required minLength={8} placeholder="Contraseña (mínimo 8)" autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} />}
    </Form>
    <p role="status">{aviso}</p>
    <div className="flex flex-wrap gap-2">{(['entrar', 'registro', 'recuperar'] as const).filter(m => m !== modo).map(m =>
      <button key={m} className="btn2" onClick={() => { setModo(m); setAviso(''); }}>{m === 'entrar' ? 'Ya tengo cuenta' : m === 'registro' ? 'Crear cuenta' : 'Olvidé mi contraseña'}</button>)}</div>
  </>;
}

export function NuevaClave() {
  const nav = useNavigate();
  return <><h1>Nueva contraseña</h1><Form button="Cambiar" onSave={async (_d, fd) => {
    const { error } = await cuenta.cambiarClave(String(fd.get('password')));
    if (!error) nav('/cuenta');
    return error;
  }}><input name="password" type="password" required minLength={8} placeholder="Contraseña nueva" autoComplete="new-password" /></Form></>;
}

export function Cuenta() {
  const { uid, profile, reload } = useAuth();
  const neg = useQuery<Negocio>(() => cuenta.negocio(uid!), [uid]);
  if (!profile) return <p>No se pudo cargar tu perfil. Vuelve a ingresar.</p>;
  return <>
    <h1>Mi cuenta</h1>
    {profile.suspended && <p role="alert" className="caja text-red-700">Tu cuenta está suspendida.</p>}
    <Link className="underline" to={`/perfil/${uid}`}>Ver mi perfil público</Link>
    <Form reset={false} button="Guardar perfil" onSave={async d => {
      const { error } = await cuenta.guardarPerfil(uid!, { full_name: d.full_name, account_type: d.account_type, zone: d.zone, bio: d.bio });
      if (!error) reload();
      return error;
    }}>
      <input name="full_name" required minLength={2} maxLength={80} defaultValue={profile.full_name} aria-label="Nombre" />
      <select name="account_type" defaultValue={profile.account_type} aria-label="Tipo de cuenta"><option value="comprador">Comprador</option><option value="vendedor">Vendedor</option><option value="negocio">Negocio</option></select>
      <input name="zone" maxLength={80} defaultValue={profile.zone ?? ''} placeholder="Zona de Sullana" />
      <textarea name="bio" maxLength={500} defaultValue={profile.bio ?? ''} placeholder="Sobre ti" />
    </Form>
    {profile.account_type === 'negocio' && !neg.loading && <>
      <h2>Perfil comercial</h2>
      <Form key={neg.data ? 'editar' : 'crear'} reset={false} button="Guardar negocio" onSave={async d => {
        const fila = { name: d.name, description: d.description, address: d.address, hours: d.hours, whatsapp: d.whatsapp || null };
        const { error } = neg.data ? await cuenta.editarNegocio(uid!, fila) : await cuenta.crearNegocio(fila);
        if (!error) neg.reload();
        return error;
      }}>
        <input name="name" required minLength={2} maxLength={80} defaultValue={neg.data?.name ?? ''} placeholder="Nombre del negocio" />
        <textarea name="description" maxLength={800} defaultValue={neg.data?.description ?? ''} placeholder="Qué ofreces" />
        <input name="address" defaultValue={neg.data?.address ?? ''} placeholder="Dirección (opcional)" />
        <input name="hours" defaultValue={neg.data?.hours ?? ''} placeholder="Horario" />
        <input name="whatsapp" inputMode="numeric" pattern="9[0-9]{8}" defaultValue={neg.data?.whatsapp ?? ''} placeholder="WhatsApp público (9 dígitos)" />
      </Form>
    </>}
    <button className="btn2" onClick={() => cuenta.salir()}>Cerrar sesión</button>
  </>;
}

export function Perfil() {
  const id = useParams().id!;
  const p = useQuery<Profile>(() => cuenta.perfil(id), [id]);
  const n = useQuery<Negocio>(() => cuenta.negocio(id), [id]);
  const prods = useQuery<Product[]>(() => productos.deVendedor(id), [id]);
  if (!p.data || p.data.suspended) return p.loading ? <p>Cargando…</p> : <p>Perfil no disponible.</p>;
  return <>
    <h1>{n.data?.name ?? p.data.full_name}</h1>
    <p>Cuenta de {p.data.account_type}{p.data.zone && ` · ${p.data.zone}`}</p>
    <p className="my-2 whitespace-pre-line">{n.data?.description ?? p.data.bio}</p>
    {n.data?.address && <p>Dirección: {n.data.address}</p>}
    {n.data?.hours && <p>Horario: {n.data.hours}</p>}
    {n.data?.whatsapp && <a className="btn inline-block" href={`https://wa.me/51${n.data.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
    <h2>Productos</h2><Estado q={prods} vacio="Sin productos publicados." /><Productos items={prods.data ?? []} />
  </>;
}
