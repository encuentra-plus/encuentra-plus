import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';

export function Privado({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const a = useAuth();
  if (!a.ready) return <p>Cargando…</p>;
  if (!a.uid) return <Navigate to="/ingresar" replace />;
  if (admin && !a.admin) return <Navigate to="/" replace />;
  return <>{children}</>;
}
