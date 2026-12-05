import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Package,
  Ruler,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductBySlugOrId, fetchRelatedProducts } from '../lib/catalogService';
import { BOX_LABELS, formatCurrency, formatWeight } from '../lib/format';
import { getFriendlyErrorMessage } from '../lib/errors';
import { useBag } from '../contexts/BagContext';
import type { ProductWithDetails } from '../types/database';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { Seo } from '../components/Seo';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, hasItem } = useBag();

  const [product, setProduct] = useState<ProductWithDetails | null>(null);
  const [related, setRelated] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50, active: false });
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      try {
        setLoading(true);
        setActiveImgIndex(0);
        setFeedback(null);
        const found = await fetchProductBySlugOrId(slug);
        if (!active) return;
        setProduct(found);
        setError(null);
        if (found?.category_id) {
          const rel = await fetchRelatedProducts(found.category_id, found.id);
          if (active) setRelated(rel);
        } else {
          setRelated([]);
        }
      } catch (err) {
        if (!active) return;
        setError(getFriendlyErrorMessage(err, 'Não foi possível carregar os detalhes desta peça.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverPos({ x, y, active: true });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/5] rounded-3xl bg-sand" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-5 w-28 bg-sand rounded-full" />
            <div className="h-10 w-3/4 bg-sand rounded-full" />
            <div className="h-8 w-36 bg-sand rounded-full" />
            <div className="h-28 w-full bg-sand rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Peça não encontrada"
          description={
            error ??
            'Este garimpo não está mais disponível ou o endereço foi alterado.'
          }
          actionLabel="Explorar catálogo"
          actionTo="/catalogo"
        />
      </div>
    );
  }

  const images = product.images;
  const currentImage = images[activeImgIndex]?.public_url;
  const isAvailable = product.status === 'disponivel';
  const isSold = product.status === 'vendido';
  const isReserved = product.status === 'reservado';
  const inBag = hasItem(product.id);

  const handleAdd = () => {
    const res = addItem(product);
    setFeedback(res.message);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Seo
        title={product.name}
        description={product.description || `${product.name} — Peça única na Foundly.`}
        image={currentImage}
      />

      <nav aria-label="Caminho" className="mb-6 flex items-center gap-2 text-sm text-cocoa">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-1.5 hover:text-espresso transition-colors py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao catálogo
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              to={`/catalogo?categoria=${product.category.slug}`}
              className="hover:text-espresso transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Galeria de Imagens */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-surface border border-divider shadow-soft cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverPos((p) => ({ ...p, active: false }))}
            onClick={() => currentImage && setZoomOpen(true)}
          >
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
                style={
                  hoverPos.active
                    ? {
                        transformOrigin: `${hoverPos.x}% ${hoverPos.y}%`,
                        transform: 'scale(1.45)',
                      }
                    : undefined
                }
                className={`w-full h-full object-cover transition-transform duration-200 ${
                  isSold ? 'opacity-80 grayscale-[20%]' : ''
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-cocoa">
                Sem imagem disponível
              </div>
            )}

            {currentImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen(true);
                }}
                aria-label="Ampliar foto"
                className="absolute bottom-4 right-4 touch-target px-3.5 py-2 rounded-full bg-surface text-espresso text-xs font-medium inline-flex items-center gap-1.5 shadow-sm border border-divider"
              >
                <ZoomIn className="w-4 h-4" />
                Ampliar
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImgIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={`w-20 h-24 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    idx === activeImgIndex
                      ? 'border-rose-cta shadow-sm'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.public_url}
                    alt={`${product.name} - foto ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações da Peça */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {isSold ? (
                <span className="px-3.5 py-1 rounded-full text-xs font-medium bg-espresso text-ivory">
                  Vendido
                </span>
              ) : isReserved ? (
                <span className="px-3.5 py-1 rounded-full text-xs font-medium bg-amber-900/90 text-ivory">
                  Reservado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium bg-rose-blush text-espresso border border-rose-soft/30">
                  <Sparkles className="w-3.5 h-3.5 text-rose-cta" />
                  Peça única
                </span>
              )}

              {product.category && (
                <span className="text-sm text-cocoa">{product.category.name}</span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-espresso leading-tight">
              {product.name}
            </h1>

            <p className={`text-2xl sm:text-3xl font-medium ${isSold ? 'text-cocoa line-through' : 'text-espresso'}`}>
              {formatCurrency(product.price_cents)}
            </p>
          </div>

          {/* Botão de Compra / Estado */}
          {isAvailable && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-4 px-6 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium text-base inline-flex items-center justify-center gap-2.5 shadow-soft transition-colors touch-target"
              >
                <ShoppingBag className="w-5 h-5" />
                {inBag ? 'Ver na sacola' : 'Adicionar à sacola'}
              </button>
              {feedback && (
                <p className="text-sm text-rose-cta text-center">{feedback}</p>
              )}
              <p className="text-xs text-cocoa text-center">
                Apenas 1 unidade disponível. Ao iniciar o checkout, a peça fica reservada por 15 minutos.
              </p>
            </div>
          )}

          {isReserved && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              Esta peça está reservada em um pagamento em andamento. Caso a reserva expire em 15 minutos, ela voltará a ficar disponível.
            </div>
          )}

          {isSold && (
            <div className="rounded-2xl bg-sand border border-divider p-4 text-sm text-espresso">
              Esta peça única já encontrou um novo lar. Confira outros garimpos disponíveis no catálogo.
            </div>
          )}

          {/* Descrição e Ficha Técnica */}
          <div className="rounded-3xl bg-surface border border-divider p-6 space-y-5 shadow-card">
            {product.description && (
              <div>
                <h2 className="font-serif text-2xl text-espresso mb-2">Sobre a peça</h2>
                <p className="text-cocoa whitespace-pre-line leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            <div className="border-t border-divider pt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-cocoa">Condição</span>
                <span className="font-medium text-espresso text-right">{product.condition}</span>
              </div>

              {product.size_measurements && (
                <div className="flex items-start justify-between gap-4">
                  <span className="text-cocoa inline-flex items-center gap-1.5">
                    <Ruler className="w-4 h-4 text-rose-soft" />
                    Tamanho / Medidas
                  </span>
                  <span className="font-medium text-espresso text-right">
                    {product.size_measurements}
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <span className="text-cocoa inline-flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-rose-soft" />
                  Embalagem e peso
                </span>
                <span className="font-medium text-espresso text-right">
                  {formatWeight(product.weight_grams)} · {BOX_LABELS[product.box_size]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Peças Relacionadas */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-divider">
          <h2 className="font-serif text-3xl text-espresso mb-6">
            Outros garimpos que você pode gostar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Modal de Zoom */}
      {zoomOpen && currentImage && (
        <div
          className="fixed inset-0 z-50 bg-espresso/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da imagem"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Fechar ampliação"
            className="absolute top-4 right-4 touch-target flex items-center justify-center rounded-full bg-ivory text-espresso"
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImgIndex((prev) => (prev - 1 + images.length) % images.length);
                }}
                aria-label="Foto anterior"
                className="absolute left-4 top-1/2 -translate-y-1/2 touch-target flex items-center justify-center rounded-full bg-ivory/90 text-espresso"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImgIndex((prev) => (prev + 1) % images.length);
                }}
                aria-label="Próxima foto"
                className="absolute right-4 top-1/2 -translate-y-1/2 touch-target flex items-center justify-center rounded-full bg-ivory/90 text-espresso"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <img
            src={currentImage}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
