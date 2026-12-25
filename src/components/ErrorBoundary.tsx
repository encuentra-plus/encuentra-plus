import { Component, type ReactNode } from 'react';

/** Evita la pantalla en blanco si una página falla. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { roto: boolean }> {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  render() {
    if (!this.state.roto) return this.props.children;
    return <p role="alert">Algo falló en esta página. <a className="underline" href="/">Volver al inicio</a></p>;
  }
}
