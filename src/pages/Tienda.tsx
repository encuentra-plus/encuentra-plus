import * as productos from '../services/productos';
import { campanasActivas } from '../services/admin';
import { Link, useSearchParams } from 'react-router-dom';
import { soles, type Category, type Product } from '../lib/types';
import { Estado } from '../components/Estado';
import { Productos } from '../components/Productos';
import { useQuery } from '../hooks/useQuery';

export function Inicio() {
  const camps = useQuery<{ id: number; title: string; body: string }[]>(campanasActivas, []);
  const q = useQuery<Product[]>(productos.recientes, []);
  const cats = useQuery<Category[]>(productos.categorias, []);
  return <>
    <section className="portada">
      {['🛍️', '📱', '👟', '🍲'].map((icono, n) => <span key={icono} aria-hidden="true" className={`flota f${n + 1}`}>{icono}</span>)}
      <h1>Encuentra y compara <span>en Sullana</span></h1>
      <p>Emprendedores, negocios del barrio y cosas que ya no usas.</p>
      <div className="acciones">
        <Link to="/catalogo" className="accion principal">Ver productos</Link>
        <Link to="/vender" className="accion naranja">Quiero vender</Link>
      </div>
    </section>
    <div className="ofertas">
      {([['Comida', 'Antojos cerca de ti', '🍟'], ['Tecnología', 'Lo último en tecnología', '🎧'], ['Segunda mano', 'Dale otra vida a tus cosas', '♻️']] as const).map(([nombre, titulo, icono]) => {
        const cat = cats.data?.find(c => c.name === nombre);
        return <Link key={nombre} to={cat ? `/catalogo?cat=${cat.id}` : '/catalogo'} className="oferta"><h3>{titulo}</h3><b>Ver {nombre.toLowerCase()}</b><i aria-hidden="true">{icono}</i></Link>;
      })}
    </div>
    {cats.data && <div className="cinta"><div>{[0, 1].flatMap(copia => cats.data!.map(c =>
      <Link key={`${copia}-${c.id}`} to={`/catalogo?cat=${c.id}`} aria-hidden={copia === 1} tabIndex={copia === 1 ? -1 : 0}>{c.name}</Link>))}</div></div>}
    {camps.data?.map(c => <div key={c.id} className="caja mt-3 border-l-8 border-l-limon"><h3>{c.title}</h3><p>{c.body}</p></div>)}
    <h2>Recién publicados</h2>
    <Estado q={q} vacio="Todavía no hay productos. Publica el primero desde Vender." />
    <Productos items={q.data ?? []} />
    <section className="porque">
      <h2>¿Por qué ENCUENTRA+?</h2>
      <div>
        <div><h3>Compara precios</h3>Mira quién ofrece el mejor precio antes de comprar.</div>
        <div><h3>Negocios de aquí</h3>Apoya a emprendedores y tiendas de Sullana.</div>
        <div><h3>Chat privado</h3>Coordina directamente con el vendedor.</div>
        <div><h3>Alertas</h3>Te avisamos cuando baje el precio que esperas.</div>
      </div>
    </section>
  </>;
}

/** Muestra quién ofrece el precio más bajo para lo que se está buscando. */
function MasBarato({ texto }: { texto: string }) {
  const q = useQuery<Product[]>(() => productos.comparables(texto), [texto]);
  const p = q.data?.find(x => x.stock > 0);
  if (!p) return null;
  return <div className="caja border-l-8 border-l-limon" role="status">
    <p>El precio más bajo para «{texto}» está en <b>{p.profiles?.full_name}</b>: <span className="precio">{soles(p.price)}</span></p>
    <p>{p.name}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      <Link className="btn" to={`/producto/${p.id}`}>Ver producto</Link>
      <Link className="btn2" to={`/comparar?q=${encodeURIComponent(texto)}`}>Comparar todos</Link>
    </div>
  </div>;
}

export function Catalogo() {
  const [params, setParams] = useSearchParams();
  const f = Object.fromEntries(params) as Record<string, string | undefined>;
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };
  const cats = useQuery<Category[]>(productos.categorias, []);
  const q = useQuery<Product[]>(() => productos.buscar(f), [params.toString()]);
  return <>
    <h1>Catálogo</h1>
    <div className="caja grid gap-2 md:grid-cols-4">
      <input aria-label="Buscar" placeholder="Buscar producto" value={f.q ?? ''} onChange={e => set('q', e.target.value)} />
      <input aria-label="Precio máximo" type="number" min="0" placeholder="Precio máximo" value={f.max ?? ''} onChange={e => set('max', e.target.value)} />
      <select aria-label="Orden" value={f.orden ?? ''} onChange={e => set('orden', e.target.value)}><option value="">Más recientes</option><option value="barato">Menor precio</option><option value="caro">Mayor precio</option></select>
      <label><input type="checkbox" checked={Boolean(f.stock)} onChange={e => set('stock', e.target.checked ? '1' : '')} /> Solo con stock</label>
    </div>
    <div className="catalogo">
      <aside className="lateral" aria-label="Categorías">
        <button aria-pressed={!f.cat} onClick={() => set('cat', '')}>Todas</button>
        {cats.data?.map(c => <button key={c.id} aria-pressed={f.cat === String(c.id)} onClick={() => set('cat', String(c.id))}>{c.name}</button>)}
      </aside>
      <div>
        {f.q?.trim() && <MasBarato texto={f.q.trim()} />}
        <Estado q={q} vacio="No hay productos con esos filtros." />
        <Productos items={q.data ?? []} />
      </div>
    </div>
  </>;
}

export function Comparar() {
  const [params, setParams] = useSearchParams();
  const texto = params.get('q') ?? '';
  const q = useQuery<Product[]>(() => productos.comparables(texto), [texto]);
  const grupos = new Map<string, Product[]>();
  q.data?.forEach(p => grupos.set(p.compare_key, [...(grupos.get(p.compare_key) ?? []), p]));
  return <>
    <h1>Comparador de precios</h1>
    <input aria-label="Producto a comparar" placeholder="Ej.: arroz 5 kg" value={texto} onChange={e => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
    <p className="my-2 text-sm">Se agrupan los productos registrados con el mismo nombre.</p>
    <Estado q={q} vacio="No hay productos para comparar." />
    {[...grupos].map(([k, items]) => <section key={k} className="caja">
      <h3>{items[0].name}</h3>
      {items.map((p, i) => <Link key={p.id} to={`/producto/${p.id}`} className="flex justify-between gap-2 border-t border-tinta/10 py-2">
        <span>{p.profiles?.full_name}<small className="block">{p.stock ? `Stock: ${p.stock}` : 'Agotado'}</small></span>
        <b>{soles(p.price)}{i === 0 && items.length > 1 && <span className="ml-1 rounded bg-limon px-1">menor</span>}</b>
      </Link>)}
    </section>)}
  </>;
}
