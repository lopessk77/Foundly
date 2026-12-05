import { Link } from 'react-router-dom';
import type { ProductWithDetails } from '../types/database';
import { formatCurrency } from '../lib/format';

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.images[0]?.public_url;
  const isSold = product.status === 'vendido';
  const isReserved = product.status === 'reservado';

  return (
    <Link
      to={`/produto/${product.slug}`}
      className="group block rounded-2xl bg-surface border border-divider overflow-hidden shadow-card hover:shadow-soft transition-all duration-300"
    >
      <div className="relative aspect-[4/5] bg-sand overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
              isSold ? 'opacity-75 grayscale-[25%]' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-cocoa/60 text-sm px-4 text-center">
            Foto em preparação
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {isSold ? (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-espresso text-ivory shadow-sm">
              Vendido
            </span>
          ) : isReserved ? (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-900/90 text-ivory shadow-sm">
              Reservado
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-ivory/95 text-espresso border border-rose-soft/40 shadow-sm">
              Peça única
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-cocoa">
          <span className="truncate">{product.category?.name ?? 'Garimpo'}</span>
          <span className="shrink-0">{product.condition}</span>
        </div>

        <h3 className="font-serif text-xl leading-snug text-espresso group-hover:text-rose-cta transition-colors line-clamp-2">
          {product.name}
        </h3>

        <div className="pt-1 flex items-center justify-between gap-2">
          <p className={`font-medium ${isSold ? 'text-cocoa line-through' : 'text-espresso'}`}>
            {formatCurrency(product.price_cents)}
          </p>
          {product.size_measurements && (
            <span className="text-xs text-cocoa truncate max-w-[50%]">
              {product.size_measurements}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
