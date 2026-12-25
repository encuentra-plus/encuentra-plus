import * as productos from '../services/productos';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { soles, type Category, type Product } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { useQuery } from '../hooks/useQuery';

export default function MisProductos() {
  const { uid, profile } = useAuth();
  const [editando, setEditando] = useState<Product | null>(null);
  const cats = useQuery<Category[]>(productos.categorias, []);
  const q = useQuery<Product[]>(() => productos.deVendedor(uid!), [uid]);
  if (profile?.account_type === 'comprador') return <p>Para vender, cambia tu tipo de cuenta en <Link className="underline" to="/cuenta">Mi cuenta</Link>.</p>;
  return <>
    <h1>{editando ? 'Editar producto' : 'Publicar producto'}</h1>
    <Estado q={cats} />
    {cats.data && <Form key={editando?.id ?? 'nuevo'} button={editando ? 'Guardar cambios' : 'Publicar'} onSave={async (d, fd) => {
      const fila: productos.ProductoDatos = { name: d.name, category_id: Number(d.category_id), price: Number(d.price), stock: Number(d.stock), description: d.description };
      const foto = fd.get('foto') as File;
      if (foto?.size) {
        if (foto.size > 2 * 1024 * 1024) return { message: 'La foto debe pesar menos de 2 MB.' };
        const s = await productos.subirFoto(uid!, foto);
        if (s.error) return s.error;
        fila.image_url = s.url;
      }
      const { error } = editando ? await productos.editar(editando.id, fila) : await productos.crear(fila);
      if (!error) { setEditando(null); q.reload(); }
      return error;
    }}>
      <input name="name" required minLength={2} maxLength={100} defaultValue={editando?.name} placeholder="Nombre (ej.: Arroz 5 kg)" />
      <select name="category_id" aria-label="Categoría" defaultValue={editando?.category_id}>{cats.data.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input name="price" type="number" step="0.01" min="0" required defaultValue={editando?.price} placeholder="Precio S/" />
      <input name="stock" type="number" step="1" min="0" required defaultValue={editando?.stock} placeholder="Stock" />
      <textarea name="description" maxLength={1500} defaultValue={editando?.description ?? ''} placeholder="Descripción" />
      <label>Foto (JPG, PNG o WebP, máx. 2 MB)<input name="foto" type="file" accept="image/jpeg,image/png,image/webp" /></label>
    </Form>}
    {editando && <button className="btn2" onClick={() => setEditando(null)}>Cancelar edición</button>}
    <h2>Mis productos</h2>
    <Estado q={q} vacio="Aún no publicas productos." />
    {q.data?.map(p => <div key={p.id} className="caja">
      <h3>{p.name}{p.hidden && ' (oculto por el administrador)'}</h3><p>{soles(p.price)} · Stock {p.stock}</p>
      <div className="mt-2 flex gap-2">
        <button className="btn2" onClick={() => { setEditando(p); window.scrollTo(0, 0); }}>Editar</button>
        {!p.hidden && <button className="btn2" onClick={async () => { if (!confirm(`¿Eliminar "${p.name}"?`)) return;
          const { error } = await productos.eliminar(p.id); error ? alert(error.message) : q.reload(); }}>Eliminar</button>}
      </div>
    </div>)}
  </>;
}
