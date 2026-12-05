import { Instagram, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  const whatsapp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '5511999999999';
  const instagram =
    (import.meta.env.VITE_INSTAGRAM_HANDLE as string | undefined) ?? 'foundly.garimpo';

  return (
    <footer className="mt-20 border-t border-divider bg-surface text-espresso">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="inline-block">
              <img
                src="/logo-foundly.png"
                alt="Foundly"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-cocoa leading-relaxed">
              Curadoria afetiva de peças únicas — moda, casa, acessórios e achados garimpados com cuidado por Cristiane.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`https://instagram.com/${instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da Foundly"
                className="touch-target flex items-center justify-center rounded-full bg-ivory border border-divider text-espresso hover:border-rose-soft hover:text-rose-cta transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp da Foundly"
                className="touch-target flex items-center justify-center rounded-full bg-ivory border border-divider text-espresso hover:border-rose-soft hover:text-rose-cta transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-3">Loja</h3>
            <ul className="space-y-2.5 text-sm text-cocoa">
              <li>
                <Link to="/catalogo" className="hover:text-espresso transition-colors">
                  Todos os garimpos
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=moda" className="hover:text-espresso transition-colors">
                  Moda
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=casa" className="hover:text-espresso transition-colors">
                  Casa & Decoração
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=acessorios" className="hover:text-espresso transition-colors">
                  Acessórios
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-3">Institucional</h3>
            <ul className="space-y-2.5 text-sm text-cocoa">
              <li>
                <Link to="/sobre" className="hover:text-espresso transition-colors">
                  Sobre a Foundly
                </Link>
              </li>
              <li>
                <Link to="/contato" className="hover:text-espresso transition-colors">
                  Fale com a Cristiane
                </Link>
              </li>
              <li>
                <Link
                  to="/trocas-e-devolucoes"
                  className="hover:text-espresso transition-colors"
                >
                  Trocas e devoluções
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-3">Privacidade e Termos</h3>
            <ul className="space-y-2.5 text-sm text-cocoa">
              <li>
                <Link to="/privacidade" className="hover:text-espresso transition-colors">
                  Política de Privacidade (LGPD)
                </Link>
              </li>
              <li>
                <Link to="/termos" className="hover:text-espresso transition-colors">
                  Termos de Uso
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-divider flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cocoa">
          <p>© {new Date().getFullYear()} Foundly. Todos os direitos reservados.</p>
          <div className="flex items-center gap-3">
            <span>Cada peça tem apenas uma unidade.</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin/login"
              className="text-cocoa/60 hover:text-espresso transition-colors"
            >
              Acesso interno
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
