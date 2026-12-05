import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useBag } from '../contexts/BagContext';

const NAV_LINKS = [
  { to: '/', label: 'Início' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contato', label: 'Contato' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { items, openBag } = useBag();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/catalogo?busca=${encodeURIComponent(q)}` : '/catalogo');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-ivory border-b border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Mobile: Botão menu hambúrguer */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={mobileOpen}
            className="touch-target flex items-center justify-center rounded-full text-espresso hover:bg-sand transition-colors -ml-2"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Logo */}
        <Link
          to="/"
          aria-label="Foundly — Página inicial"
          className="flex items-center shrink-0 py-1"
        >
          <img
            src="/logo-foundly.png"
            alt="Foundly"
            className="h-9 sm:h-11 w-auto object-contain"
          />
        </Link>

        {/* Desktop: Navegação completa */}
        <nav aria-label="Menu principal" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-base transition-colors py-2 border-b-2 ${
                  isActive
                    ? 'text-espresso font-medium border-rose-soft'
                    : 'text-cocoa border-transparent hover:text-espresso'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop: Busca visível + Sacola */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="hidden lg:flex items-center relative">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar garimpos..."
              aria-label="Buscar garimpos"
              className="w-56 xl:w-64 pl-4 pr-11 py-2 rounded-full bg-surface border border-divider text-base text-espresso placeholder:text-cocoa/60 focus:outline-none focus:border-rose-soft transition-colors"
            />
            <button
              type="submit"
              aria-label="Pesquisar"
              className="absolute right-1 top-1/2 -translate-y-1/2 touch-target flex items-center justify-center text-cocoa hover:text-espresso rounded-full"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={openBag}
            aria-label={`Abrir sacola (${items.length} itens)`}
            className="relative touch-target flex items-center justify-center rounded-full bg-surface border border-divider hover:bg-sand text-espresso transition-colors px-3 gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="hidden sm:inline text-sm font-medium">Sacola</span>
            {items.length > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-cta text-white text-xs font-medium flex items-center justify-center">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Menu mobile fullscreen opaco via portal (fora do stacking context do header) */}
      {mobileOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] lg:hidden bg-ivory text-espresso flex flex-col overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
          >
            {/* Topo alinhado ao cabeçalho */}
            <div className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-divider shrink-0 bg-ivory">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                aria-label="Foundly — Página inicial"
                className="flex items-center py-1"
              >
                <img src="/logo-foundly.png" alt="Foundly" className="h-9 w-auto object-contain" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fechar menu"
                className="touch-target flex items-center justify-center rounded-full text-espresso hover:bg-sand transition-colors -mr-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Busca no topo */}
            <div className="px-4 sm:px-6 pt-5 pb-3">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar peças..."
                  aria-label="Buscar peças"
                  className="w-full pl-4 pr-12 py-2.5 rounded-full bg-surface border border-divider text-base text-espresso placeholder:text-cocoa/60 focus:outline-none focus:border-rose-soft min-h-[44px]"
                />
                <button
                  type="submit"
                  aria-label="Pesquisar"
                  className="absolute right-1 top-1/2 -translate-y-1/2 touch-target flex items-center justify-center text-cocoa hover:text-espresso rounded-full"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>
            </div>

            {/* Links principais (sem atalhos do painel) */}
            <nav className="px-4 sm:px-6 py-3 flex flex-col gap-1.5" aria-label="Links do menu">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-2xl text-base min-h-[44px] flex items-center transition-colors ${
                      isActive
                        ? 'bg-rose-blush text-espresso font-medium'
                        : 'text-espresso hover:bg-surface'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto px-4 sm:px-6 py-5 border-t border-divider text-sm text-cocoa flex flex-col gap-1">
              <Link
                to="/trocas-e-devolucoes"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center px-2 rounded-xl hover:text-espresso hover:bg-surface"
              >
                Trocas e devoluções
              </Link>
              <Link
                to="/privacidade"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center px-2 rounded-xl hover:text-espresso hover:bg-surface"
              >
                Privacidade (LGPD)
              </Link>
              <Link
                to="/termos"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center px-2 rounded-xl hover:text-espresso hover:bg-surface"
              >
                Termos de Uso
              </Link>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
