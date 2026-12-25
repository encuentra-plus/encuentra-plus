import { Link } from 'react-router-dom';
import { soles, type Product } from '../lib/types';

export function Productos({ items }: { items: Product[] }) {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{items.map(p => (
    <Link key={p.id} to={`/producto/${p.id}`} className="tarjeta overflow-hidden rounded-2xl border border-tinta/10 bg-white">
      {p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" />}
      <div className="p-3">
        <span className="inline-block rounded bg-limon px-2 font-display text-lg font-extrabold">{soles(p.price)}</span>
        <h3 className="mt-1 leading-tight">{p.name}</h3>
        <p className="text-sm opacity-70">{p.profiles?.full_name} · {p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'}</p>
      </div>
    </Link>))}</div>;
}
