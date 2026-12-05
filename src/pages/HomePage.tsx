import { useEffect, useState } from 'react';
import { ArrowRight, Heart, PackageCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchPublishedProducts } from '../lib/catalogService';
import { getFriendlyErrorMessage } from '../lib/errors';
import type { Category, ProductWithDetails } from '../types/database';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { EmptyState } from '../components/EmptyState';
import { Seo } from '../components/Seo';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [cats, prods] = await Promise.all([
          fetchCategories(),
          fetchPublishedProducts({ sort: 'recent' }),
        ]);
        if (!active) return;
        setCategories(cats);
        setProducts(prods.slice(0, 8));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(getFriendlyErrorMessage(err, 'Não foi possível carregar os garimpos agora.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const heroFeatured = products.find((p) => p.status === 'disponivel' && p.images.length > 0);

  return (
    <div>
      <Seo
        title="Foundly — Garimpos Únicos e Curadoria Especial"
        description="Loja online de peças únicas de moda, casa, acessórios, livros e achados garimpados com carinho por Cristiane."
      />

      {/* Hero Editorial */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="rounded-3xl bg-gradient-to-br from-sand via-ivory to-rose-blush/60 border border-divider overflow-hidden shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-12 lg:p-16 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-divider text-xs sm:text-sm text-espresso">
                <Sparkles className="w-3.5 h-3.5 text-rose-cta" />
                Curadoria de Cristiane · Peças únicas
              </span>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] text-espresso">
                Achados únicos com alma, história e elegância.
              </h1>

              <p className="text-cocoa text-base sm:text-lg max-w-xl leading-relaxed">
                Cada peça da Foundly é garimpada individualmente em apenas uma unidade — de moda atemporal a objetos especiais para a casa.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
                >
                  Explorar garimpos
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/sobre"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-surface hover:bg-sand border border-divider text-espresso font-medium transition-colors touch-target"
                >
                  Conhecer a história
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-10 lg:p-10">
              {heroFeatured ? (
                <Link
                  to={`/produto/${heroFeatured.slug}`}
                  className="group block relative aspect-[4/5] rounded-2xl overflow-hidden shadow-soft border border-divider bg-sand"
                >
                  <img
                    src={heroFeatured.images[0].public_url}
                    alt={heroFeatured.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-surface p-4 border border-divider">
                    <span className="text-xs uppercase tracking-wider text-rose-cta font-medium">
                      Destaque recente · Peça única
                    </span>
                    <p className="font-serif text-xl text-espresso truncate mt-0.5">
                      {heroFeatured.name}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/5] rounded-2xl bg-surface border border-divider flex flex-col items-center justify-center p-8 text-center shadow-card">
                  <img
                    src="/logo-foundly.png"
                    alt="Foundly"
                    className="h-14 sm:h-16 w-auto mb-5"
                  />
                  <p className="font-serif text-2xl text-espresso mb-2">
                    Garimpo com olhar atento
                  </p>
                  <p className="text-sm text-cocoa max-w-xs">
                    Peças selecionadas uma a uma. Quando uma vai embora, outra história começa.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-espresso">
              Explore por categoria
            </h2>
            <p className="text-cocoa mt-1">
              Encontre tesouros em cada cantinho da loja.
            </p>
          </div>
          <Link
            to="/catalogo"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-rose-cta hover:text-rose-cta-hover py-2"
          >
            Ver tudo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalogo?categoria=${cat.slug}`}
              className="group rounded-2xl bg-surface hover:bg-rose-blush/70 border border-divider hover:border-rose-soft/60 p-4 text-center transition-all duration-200 shadow-card flex flex-col items-center justify-center min-h-[88px]"
            >
              <span className="font-serif text-xl text-espresso group-hover:text-rose-cta transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Novidades */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-espresso">
              Novidades garimpadas
            </h2>
            <p className="text-cocoa mt-1">
              Cada item tem quantidade única. Garanta o seu antes que seja vendido.
            </p>
          </div>
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-cta hover:text-rose-cta-hover shrink-0 py-2"
          >
            Ver catálogo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <EmptyState
            title="Ops, não carregamos a vitrine"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => window.location.reload()}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="Novos garimpos chegando"
            description="Cristiane está fotografando e preparando novas peças únicas. Volte em breve ou acompanhe nossas novidades."
            actionLabel="Conhecer a Foundly"
            actionTo="/sobre"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Pilares da curadoria */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-surface border border-divider p-6 sm:p-8 space-y-3 shadow-card">
            <div className="w-11 h-11 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-espresso">Peças únicas</h3>
            <p className="text-cocoa text-sm leading-relaxed">
              Sem estoque repetido: cada roupa, livro ou objeto tem apenas uma unidade selecionada a dedo.
            </p>
          </div>

          <div className="rounded-2xl bg-surface border border-divider p-6 sm:p-8 space-y-3 shadow-card">
            <div className="w-11 h-11 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-espresso">Curadoria transparente</h3>
            <p className="text-cocoa text-sm leading-relaxed">
              Fotos reais, estado de conservação descrito com honestidade e medidas detalhadas para uma escolha segura.
            </p>
          </div>

          <div className="rounded-2xl bg-surface border border-divider p-6 sm:p-8 space-y-3 shadow-card">
            <div className="w-11 h-11 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-espresso">Embalagem com carinho</h3>
            <p className="text-cocoa text-sm leading-relaxed">
              Cada pedido é conferido, protegido e enviado com todo cuidado para chegar impecável até você.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
