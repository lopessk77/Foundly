import { useEffect, useState } from 'react';
import { Package, Plus, ShoppingBag, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchAdminProducts,
  fetchAdminStats,
  type AdminDashboardStats,
} from '../../lib/adminService';
import { formatCurrency, STATUS_LABELS } from '../../lib/format';
import { getFriendlyErrorMessage } from '../../lib/errors';
import type { ProductWithDetails } from '../../types/database';
import { Seo } from '../../components/Seo';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentProducts, setRecentProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [s, prods] = await Promise.all([fetchAdminStats(), fetchAdminProducts()]);
        if (!active) return;
        setStats(s);
        setRecentProducts(prods.slice(0, 5));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(getFriendlyErrorMessage(err, 'Não foi possível carregar o resumo do painel.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <Seo title="Painel Administrativo" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-espresso">Resumo da loja</h1>
          <p className="text-cocoa text-sm mt-1">
            Acompanhe suas peças únicas disponíveis, pedidos e vendas do mês.
          </p>
        </div>
        <Link
          to="/admin/produtos/novo"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
        >
          <Plus className="w-4 h-4" />
          Cadastrar peça
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-sand" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-surface border border-divider p-6 shadow-card space-y-2">
            <div className="flex items-center justify-between text-cocoa text-sm">
              <span>Peças disponíveis</span>
              <Package className="w-5 h-5 text-rose-cta" />
            </div>
            <p className="font-serif text-4xl text-espresso">{stats?.availableCount ?? 0}</p>
            <p className="text-xs text-cocoa">
              {stats?.pausedCount ?? 0} pausada(s) · {stats?.soldCount ?? 0} vendida(s)
            </p>
          </div>

          <div className="rounded-3xl bg-surface border border-divider p-6 shadow-card space-y-2">
            <div className="flex items-center justify-between text-cocoa text-sm">
              <span>Pedidos</span>
              <ShoppingBag className="w-5 h-5 text-rose-cta" />
            </div>
            <p className="font-serif text-4xl text-espresso">{stats?.ordersCount ?? 0}</p>
            <p className="text-xs text-cocoa">Total registrado na loja</p>
          </div>

          <div className="rounded-3xl bg-surface border border-divider p-6 shadow-card space-y-2">
            <div className="flex items-center justify-between text-cocoa text-sm">
              <span>Vendas do mês</span>
              <TrendingUp className="w-5 h-5 text-rose-cta" />
            </div>
            <p className="font-serif text-4xl text-espresso">
              {formatCurrency(stats?.monthSalesCents ?? 0)}
            </p>
            <p className="text-xs text-cocoa">Pedidos pagos no mês atual</p>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-surface border border-divider p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-espresso">Últimas peças cadastradas</h2>
          <Link to="/admin/produtos" className="text-sm text-rose-cta hover:underline py-1">
            Ver todas
          </Link>
        </div>

        {!loading && recentProducts.length === 0 ? (
          <p className="text-cocoa text-sm py-4">
            Nenhuma peça cadastrada ainda. Clique em "Cadastrar peça" para começar!
          </p>
        ) : (
          <div className="divide-y divide-divider">
            {recentProducts.map((p) => (
              <Link
                key={p.id}
                to={`/admin/produtos/${p.id}/editar`}
                className="flex items-center gap-4 py-3 hover:bg-sand/40 -mx-2 px-2 rounded-2xl transition-colors"
              >
                <div className="w-12 h-14 rounded-xl bg-sand overflow-hidden shrink-0">
                  {p.images[0] && (
                    <img
                      src={p.images[0].public_url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-espresso truncate">{p.name}</p>
                  <p className="text-xs text-cocoa">
                    {formatCurrency(p.price_cents)} · {STATUS_LABELS[p.status]}
                    {!p.is_published ? ' (Pausada)' : ''}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
