import { Link } from 'react-router-dom';
import { Estado } from '../components/Estado';
import { useQuery } from '../hooks/useQuery';
import { tiendas } from '../services/cuenta';

type Tienda = { id: number; owner_id: string; name: string; description: string | null; logo_url: string | null };

export default function Tiendas() {
  const q = useQuery<Tienda[]>(tiendas, []);
  return <>
    <h1>Tiendas de Sullana</h1>
    <Estado q={q} vacio="Todavía no hay tiendas. Crea la tuya en Mi cuenta." />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{q.data?.map(t =>
      <Link key={t.id} to={`/tienda/${t.owner_id}`} className="tarjeta">
        {t.logo_url ? <img src={t.logo_url} alt={`Logo de ${t.name}`} loading="lazy" /> : <div className="sinfoto" aria-hidden="true">🏪</div>}
        <div className="info"><h3>{t.name}</h3><p className="text-sm">{t.description?.slice(0, 80)}</p></div>
      </Link>)}</div>
  </>;
}
