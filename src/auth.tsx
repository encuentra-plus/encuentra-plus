import * as cuenta from './services/cuenta';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Profile } from './lib/types';

type Ctx = { uid: string | null; profile: Profile | null; admin: boolean; ready: boolean; reload: () => void };
const AuthCtx = createContext<Ctx>({ uid: null, profile: null, admin: false, ready: false, reload: () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  const [data, setData] = useState<{ uid: string | null; profile: Profile | null; admin: boolean }>();
  const [n, setN] = useState(0);
  useEffect(() => {
    cuenta.sesionActual().then(({ data }) => setUid(data.session?.user.id ?? null));
    return cuenta.alCambiarSesion(setUid);
  }, []);
  useEffect(() => {
    if (uid === undefined) return;
    if (!uid) { setData({ uid, profile: null, admin: false }); return; }
    Promise.all([
      cuenta.perfil(uid),
      cuenta.esAdmin(uid),
    ]).then(([p, a]) => setData({ uid, profile: p.data, admin: Boolean(a.data) }));
  }, [uid, n]);
  const ready = data !== undefined && data.uid === uid;
  return <AuthCtx.Provider value={{ uid: uid ?? null, profile: data?.profile ?? null, admin: data?.admin ?? false, ready, reload: () => setN(x => x + 1) }}>{children}</AuthCtx.Provider>;
}
