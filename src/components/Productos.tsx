import { Link } from 'react-router-dom';
import { soles, type Product } from '../lib/types';

export function Productos({ items }: { items: Product[] }) {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{items.map(p => (
    <Link key={p.id} to={`/producto/${p.id}`} className="tarjeta">
      {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <div className="sinfoto" aria-hidden="true">🛍️</div>}
      <div className="info">
        <h3>{p.name}</h3>
        <span className="precio">{soles(p.price)}</span>
        <p className="text-sm opacity-70">{p.profiles?.full_name} · {p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'}</p>
      </div>
    </Link>))}</div>;
}
