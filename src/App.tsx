import { NavLink, Route, Routes, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import { ContadorAvisos } from './components/ContadorAvisos';
import { ErrorBoundary } from './components/ErrorBoundary';
import { configured } from './lib/supabase';
import { Privado } from './components/Privado';
import { Inicio, Catalogo, Comparar } from './pages/Tienda';
import Producto from './pages/Producto';
import { Ingresar, Cuenta, Perfil, NuevaClave } from './pages/Cuenta';
import MisProductos from './pages/MisProductos';
import Muro from './pages/Muro';
import Chat from './pages/Chat';
import { Favoritos, Lista, Alertas, Avisos } from './pages/Personal';
import Admin from './pages/Admin';
import Pedidos from './pages/Pedidos';
import Tiendas from './pages/Tiendas';

export default function App() {
  const { uid, admin } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (!configured) return <main className="mx-auto max-w-lg p-6"><h1>Falta conectar Supabase</h1><p>Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY. Los pasos están en README.md.</p></main>;
  const links = [['/', 'Inicio'], ['/catalogo', 'Catálogo'], ['/tiendas', 'Tiendas'], ['/comparar', 'Comparar'], ['/publicaciones', 'Publicaciones'], ['/consultas', 'Consultas'],
    ...(uid ? [['/vender', 'Vender'], ['/pedidos', 'Pedidos'], ['/chat', 'Chat'], ['/avisos', 'Avisos'], ['/favoritos', 'Favoritos'], ['/lista', 'Lista'], ['/alertas', 'Alertas'], ['/cuenta', 'Mi cuenta']] : [['/ingresar', 'Ingresar']]),
    ...(admin ? [['/admin', 'Admin']] : [])];
  return <>
    <header className="cabecera">
      <div className="fila">
        <Link to="/" className="logo">ENCUENTRA<span>+</span></Link>
        <form className="buscador" role="search" onSubmit={e => {
          e.preventDefault();
          const texto = String(new FormData(e.currentTarget).get('q') ?? '').trim();
          navigate(texto ? `/catalogo?q=${encodeURIComponent(texto)}` : '/catalogo');
        }}>
          <input name="q" aria-label="Buscar productos" placeholder="¿Qué estás buscando?" />
          <button>Buscar</button>
        </form>
      </div>
      <div className="barra">
        <nav>{links.map(([to, t]) =>
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'activo' : '')}>{t}{to === '/avisos' && uid && <ContadorAvisos uid={uid} />}</NavLink>)}</nav>
      </div>
    </header>
    <main className="mx-auto max-w-6xl p-4">
      <ErrorBoundary key={pathname}>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/comparar" element={<Comparar />} />
        <Route path="/producto/:id" element={<Producto />} />
        <Route path="/perfil/:id" element={<Perfil />} />
        <Route path="/tienda/:id" element={<Perfil />} />
        <Route path="/tiendas" element={<Tiendas />} />
        <Route path="/pedidos" element={<Privado><Pedidos /></Privado>} />
        <Route path="/publicaciones" element={<Muro key="p" kind="publicacion" />} />
        <Route path="/consultas" element={<Muro key="c" kind="consulta" />} />
        <Route path="/ingresar" element={<Ingresar />} />
        <Route path="/nueva-clave" element={<Privado><NuevaClave /></Privado>} />
        <Route path="/cuenta" element={<Privado><Cuenta /></Privado>} />
        <Route path="/vender" element={<Privado><MisProductos /></Privado>} />
        <Route path="/chat/:id?" element={<Privado><Chat /></Privado>} />
        <Route path="/avisos" element={<Privado><Avisos /></Privado>} />
        <Route path="/favoritos" element={<Privado><Favoritos /></Privado>} />
        <Route path="/lista" element={<Privado><Lista /></Privado>} />
        <Route path="/alertas" element={<Privado><Alertas /></Privado>} />
        <Route path="/admin" element={<Privado admin><Admin /></Privado>} />
        <Route path="*" element={<p>Esta página no existe. <Link to="/" className="underline">Volver al inicio</Link></p>} />
      </Routes>
      </ErrorBoundary>
    </main>
  </>;
}
