import { ExternalLink, LayoutDashboard, LogOut, Package, PlusCircle } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Resumo', icon: LayoutDashboard, end: true },
  { to: '/admin/produtos', label: 'Produtos', icon: Package, end: false },
  { to: '/admin/produtos/novo', label: 'Nova peça', icon: PlusCircle, end: true },
];

export function AdminLayout() {
  const { signOut, profile } = useAuth();

  return (
    <div className="min-h-screen bg-ivory text-espresso flex flex-col pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 bg-ivory border-b border-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2.5">
              <img src="/logo-foundly.png" alt="Foundly" className="h-8 w-auto" />
              <span className="hidden sm:inline-block text-xs px-2.5 py-0.5 rounded-full bg-rose-blush text-rose-cta font-medium">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {profile?.full_name && (
              <span className="hidden md:inline text-sm text-cocoa mr-2">
                Olá, {profile.full_name.split(' ')[0]}
              </span>
            )}
            <Link
              to="/"
              className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-divider bg-surface text-sm text-espresso hover:bg-sand transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Ver loja</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-divider bg-surface text-sm text-espresso hover:bg-sand transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block lg:col-span-3">
          <nav className="rounded-3xl bg-surface border border-divider p-4 space-y-1.5 shadow-card sticky top-24">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-rose-cta text-white'
                        : 'text-espresso hover:bg-sand'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Conteúdo */}
        <main className="lg:col-span-9 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Navegação fixa inferior no celular */}
      <nav
        aria-label="Menu administrativo móvel"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-divider grid grid-cols-3"
      >
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2.5 text-xs font-medium min-h-[56px] ${
                  isActive ? 'text-rose-cta' : 'text-cocoa'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
