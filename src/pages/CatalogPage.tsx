import { useEffect, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchPublishedProducts } from '../lib/catalogService';
import { PRODUCT_CONDITIONS } from '../lib/format';
import { getFriendlyErrorMessage } from '../lib/errors';
import type { Category, ProductWithDetails } from '../types/database';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { EmptyState } from '../components/EmptyState';
import { Seo } from '../components/Seo';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('busca') ?? '';
  const categorySlug = searchParams.get('categoria') ?? '';
  const condition = searchParams.get('condicao') ?? '';
  const size = searchParams.get('tamanho') ?? '';
  const minPrice = searchParams.get('min') ?? '';
  const maxPrice = searchParams.get('max') ?? '';
  const sort = (searchParams.get('ordenar') as 'recent' | 'price_asc' | 'price_desc') || 'recent';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    void fetchCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const minCents = minPrice ? Math.round(Number(minPrice) * 100) : undefined;
        const maxCents = maxPrice ? Math.round(Number(maxPrice) * 100) : undefined;
        const data = await fetchPublishedProducts({
          search,
          categorySlug,
          condition,
          size,
          minPriceCents: Number.isFinite(minCents) ? minCents : undefined,
          maxPriceCents: Number.isFinite(maxCents) ? maxCents : undefined,
          sort,
        });
        if (!active) return;
        setProducts(data);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(getFriendlyErrorMessage(err, 'Não foi possível carregar o catálogo.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [search, categorySlug, condition, size, minPrice, maxPrice, sort]);

  const hasActiveFilters = Boolean(
    search || categorySlug || condition || size || minPrice || maxPrice
  );

  const filterControls = (
    <div className="space-y-5">
      <div>
        <label htmlFor="filtro-categoria" className="block text-sm font-medium text-espresso mb-1.5">
          Categoria
        </label>
        <select
          id="filtro-categoria"
          value={categorySlug}
          onChange={(e) => updateParam('categoria', e.target.value)}
          className="w-full rounded-xl bg-surface border border-divider px-3.5 py-2.5 text-base text-espresso focus:outline-none focus:border-rose-soft min-h-[44px]"
        >
          <option value="">Todas as categorias</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtro-condicao" className="block text-sm font-medium text-espresso mb-1.5">
          Condição
        </label>
        <select
          id="filtro-condicao"
          value={condition}
          onChange={(e) => updateParam('condicao', e.target.value)}
          className="w-full rounded-xl bg-surface border border-divider px-3.5 py-2.5 text-base text-espresso focus:outline-none focus:border-rose-soft min-h-[44px]"
        >
          <option value="">Todas as condições</option>
          {PRODUCT_CONDITIONS.map((cond) => (
            <option key={cond} value={cond}>
              {cond}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtro-tamanho" className="block text-sm font-medium text-espresso mb-1.5">
          Tamanho ou medida
        </label>
        <input
          id="filtro-tamanho"
          type="text"
          value={size}
          onChange={(e) => updateParam('tamanho', e.target.value)}
          placeholder="Ex.: M, 38, 25 cm..."
          className="w-full rounded-xl bg-surface border border-divider px-3.5 py-2.5 text-base text-espresso placeholder:text-cocoa/55 focus:outline-none focus:border-rose-soft min-h-[44px]"
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-espresso mb-1.5">
          Faixa de preço (R$)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            inputMode="decimal"
            aria-label="Preço mínimo"
            value={minPrice}
            onChange={(e) => updateParam('min', e.target.value)}
            placeholder="Mín"
            className="w-full rounded-xl bg-surface border border-divider px-3 py-2.5 text-base text-espresso placeholder:text-cocoa/55 focus:outline-none focus:border-rose-soft min-h-[44px]"
          />
          <input
            type="number"
            min="0"
            inputMode="decimal"
            aria-label="Preço máximo"
            value={maxPrice}
            onChange={(e) => updateParam('max', e.target.value)}
            placeholder="Máx"
            className="w-full rounded-xl bg-surface border border-divider px-3 py-2.5 text-base text-espresso placeholder:text-cocoa/55 focus:outline-none focus:border-rose-soft min-h-[44px]"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full py-2.5 px-4 rounded-full border border-divider text-sm font-medium text-espresso hover:bg-sand transition-colors touch-target"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Seo
        title="Catálogo de Garimpos"
        description="Busque e filtre peças únicas de moda, casa, acessórios, livros e mais na Foundly."
      />

      <div className="mb-8 space-y-2">
        <h1 className="font-serif text-4xl sm:text-5xl text-espresso">
          Catálogo de garimpos
        </h1>
        <p className="text-cocoa">
          Peças únicas disponíveis e histórico recente de achados já vendidos.
        </p>
      </div>

      {/* Barra superior: busca + ordenação + botão filtros mobile */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-cocoa absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => updateParam('busca', e.target.value)}
            placeholder="Buscar por nome, descrição ou medida..."
            aria-label="Buscar no catálogo"
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-surface border border-divider text-base text-espresso placeholder:text-cocoa/60 focus:outline-none focus:border-rose-soft min-h-[44px]"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-divider text-espresso text-sm font-medium touch-target"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>

          <select
            aria-label="Ordenar peças"
            value={sort}
            onChange={(e) => updateParam('ordenar', e.target.value)}
            className="flex-1 sm:flex-none rounded-full bg-surface border border-divider px-4 py-2.5 text-base text-espresso focus:outline-none focus:border-rose-soft min-h-[44px]"
          >
            <option value="recent">Mais recentes</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block lg:col-span-3 rounded-3xl bg-surface border border-divider p-6 shadow-card sticky top-24">
          <div className="flex items-center gap-2 mb-5 pb-3 border-b border-divider">
            <Filter className="w-4 h-4 text-rose-cta" />
            <h2 className="font-serif text-2xl text-espresso">Filtros</h2>
          </div>
          {filterControls}
        </aside>

        {/* Grade de Produtos */}
        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <EmptyState
              title="Não foi possível carregar"
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => window.location.reload()}
            />
          ) : products.length === 0 ? (
            <EmptyState
              title="Nenhuma peça encontrada"
              description={
                hasActiveFilters
                  ? 'Tente ajustar ou limpar os filtros para ver mais garimpos.'
                  : 'Ainda não há peças publicadas no catálogo.'
              }
              actionLabel={hasActiveFilters ? 'Limpar filtros' : 'Voltar ao início'}
              onAction={hasActiveFilters ? clearFilters : undefined}
              actionTo={hasActiveFilters ? undefined : '/'}
            />
          ) : (
            <>
              <p className="text-sm text-cocoa mb-4">
                {products.length}{' '}
                {products.length === 1 ? 'peça encontrada' : 'peças encontradas'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Drawer de Filtros Mobile */}
      {filtersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filtros do catálogo"
        >
          <div
            className="fixed inset-0 bg-espresso/35"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-ivory h-full p-5 overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-divider">
              <h2 className="font-serif text-2xl text-espresso">Filtros</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Fechar filtros"
                className="touch-target flex items-center justify-center rounded-full hover:bg-sand"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1">{filterControls}</div>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-rose-cta text-white font-medium touch-target"
            >
              Ver resultados
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
