import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Evita expor detalhes técnicos no console em produção
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ivory text-espresso flex flex-col items-center justify-center px-6 text-center">
          <img
            src="/logo-foundly.png"
            alt="Foundly"
            className="h-12 w-auto mb-6 opacity-90"
          />
          <h1 className="font-serif text-3xl sm:text-4xl mb-3">
            Algo saiu do esperado
          </h1>
          <p className="text-cocoa max-w-md mb-8">
            Pedimos desculpas pelo imprevisto. Recarregue a página ou volte para o início.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
          >
            Voltar ao início
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
