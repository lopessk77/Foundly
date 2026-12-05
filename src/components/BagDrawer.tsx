import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBag } from '../contexts/BagContext';
import { formatCurrency } from '../lib/format';

export function BagDrawer() {
  const { items, isOpen, closeBag, removeItem, subtotalCents } = useBag();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
    >
      <div
        className="fixed inset-0 bg-espresso/35"
        onClick={closeBag}
      />

      <aside className="relative w-full max-w-md bg-ivory h-full shadow-2xl flex flex-col border-l border-divider">
        <div className="flex items-center justify-between px-5 h-16 border-b border-divider bg-ivory shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-rose-cta" />
            <h2 className="font-serif text-2xl text-espresso">Sua sacola</h2>
          </div>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Fechar sacola"
            className="touch-target flex items-center justify-center rounded-full text-espresso hover:bg-sand transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-surface border border-divider mx-auto flex items-center justify-center text-cocoa">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-serif text-2xl text-espresso">Sua sacola está vazia</p>
              <p className="text-cocoa text-sm max-w-xs mx-auto">
                Cada garimpo da Foundly tem apenas uma unidade. Explore o catálogo para encontrar sua próxima peça especial.
              </p>
              <Link
                to="/catalogo"
                onClick={closeBag}
                className="inline-flex items-center justify-center mt-2 px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 p-3 rounded-2xl bg-surface border border-divider"
              >
                <Link
                  to={`/produto/${item.slug}`}
                  onClick={closeBag}
                  className="w-20 h-24 rounded-xl bg-sand overflow-hidden shrink-0"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-rose-blush text-espresso mb-1">
                      Peça única
                    </span>
                    <Link
                      to={`/produto/${item.slug}`}
                      onClick={closeBag}
                      className="block font-serif text-lg text-espresso leading-tight truncate hover:text-rose-cta"
                    >
                      {item.name}
                    </Link>
                    {item.size_measurements && (
                      <p className="text-xs text-cocoa truncate mt-0.5">
                        {item.size_measurements}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-medium text-espresso">
                      {formatCurrency(item.price_cents)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.name}`}
                      className="touch-target flex items-center justify-center text-cocoa hover:text-rose-cta rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-divider bg-surface space-y-3">
            <div className="flex items-center justify-between text-base">
              <span className="text-cocoa">Subtotal</span>
              <span className="font-semibold text-espresso">
                {formatCurrency(subtotalCents)}
              </span>
            </div>
            {import.meta.env.VITE_FOUNDLY_CHECKOUT_TEST === 'true' ? (
              <Link
                to="/checkout"
                onClick={closeBag}
                className="flex w-full items-center justify-center rounded-full bg-rose-cta px-6 py-3.5 font-medium text-white touch-target"
              >
                Continuar para o checkout
              </Link>
            ) : (
              <p className="text-cocoa">Checkout em breve.</p>
            )}
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}
