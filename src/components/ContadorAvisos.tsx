import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery } from '../hooks/useQuery';
import { sinLeer } from '../services/personal';
import { alInsertar } from '../services/social';

export function ContadorAvisos({ uid }: { uid: string }) {
  const { pathname } = useLocation();
  const q = useQuery<{ id: number }[]>(sinLeer, [uid, pathname]);
  useEffect(() => alInsertar('notifications', `user_id=eq.${uid}`, q.reload), [uid]);
  const n = q.data?.length ?? 0;
  return n > 0 ? <span className="ml-1 rounded-full bg-limon px-1.5 text-sm text-tinta">{n}</span> : null;
}
