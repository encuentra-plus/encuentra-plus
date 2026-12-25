import { useState, type FormEvent, type ReactNode } from 'react';

/** Formulario que guarda, evita doble envío y muestra el error. */
export function Form({ onSave, button, children, reset = true }: { onSave: (d: Record<string, string>, f: FormData) => Promise<{ message: string } | null | void>; button: string; children: ReactNode; reset?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const d: Record<string, string> = {};
    fd.forEach((v, k) => { if (typeof v === 'string') d[k] = v.trim(); });
    setBusy(true); setMsg('');
    const err = await onSave(d, fd);
    setBusy(false);
    if (err) setMsg(`No se pudo guardar: ${err.message}`);
    else { setMsg('Guardado'); if (reset) form.reset(); }
  }
  return <form onSubmit={submit} className="caja grid max-w-xl gap-2">{children}<button className="btn" disabled={busy}>{busy ? 'Guardando…' : button}</button><p role="status">{msg}</p></form>;
}
