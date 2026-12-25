import { useCallback, useEffect, useState } from 'react';

type Result = { data: unknown; error: { message: string } | null };
/** Lee datos de Supabase y permite recargarlos. */
export function useQuery<T>(query: () => PromiseLike<Result>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [n, setN] = useState(0);
  const key = JSON.stringify(deps);
  useEffect(() => {
    let vivo = true;
    query().then(r => { if (vivo) setState({ data: (r.data ?? undefined) as T, error: r.error?.message, loading: false }); });
    return () => { vivo = false; };
  }, [key, n]);
  return { ...state, reload: useCallback(() => setN(x => x + 1), []) };
}
