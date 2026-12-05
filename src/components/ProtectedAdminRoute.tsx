import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedAdminRoute() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-soft border-t-rose-cta animate-spin mx-auto" />
          <p className="text-cocoa text-sm">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-6 text-center">
        <div className="max-w-md bg-surface border border-divider rounded-3xl p-8 shadow-soft">
          <img src="/logo-foundly.png" alt="Foundly" className="h-10 mx-auto mb-5" />
          <h1 className="font-serif text-3xl text-espresso mb-3">Acesso restrito</h1>
          <p className="text-cocoa mb-6">
            Esta área é exclusiva para a administração da loja Foundly. Sua conta atual não possui permissão de administradora.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/"
              className="inline-flex items-center justify-center px-5 py-3 rounded-full border border-divider text-espresso hover:bg-sand transition-colors touch-target"
            >
              Ir para a loja
            </a>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center px-5 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white transition-colors touch-target"
            >
              Trocar de conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
