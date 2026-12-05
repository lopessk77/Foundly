import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  deleteProduct,
  fetchAdminProducts,
  toggleProductPublished,
  updateProductStatus,
} from '../../lib/adminService';
import { formatCurrency, STATUS_LABELS } from '../../lib/format';
import { getFriendlyErrorMessage } from '../../lib/errors';
import type { ProductWithDetails } from '../../types/database';
import { Seo } from '../../components/Seo';

type FilterTab = 'todos' | 'disponivel' | 'pausados' | 'vendido';

export function AdminProductsPage() {
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<FilterTab>('todos');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Não foi possível carregar os produtos.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = products.filter((p) => {
    if (tab === 'disponivel' && (p.status !== 'disponivel' || !p.is_published)) return false;
    if (tab === 'pausados' && p.is_published) return false;
    if (tab === 'vendido' && p.status !== 'vendido') return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.category?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const handleTogglePause = async (p: ProductWithDetails) => {
    try {
      setBusyId(p.id);
      await toggleProductPublished(p.id, !p.is_published);
      setProducts((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, is_published: !p.is_published } : item
        )
      );
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSold = async (p: ProductWithDetails) => {
    const nextStatus = p.status === 'vendido' ? 'disponivel' : 'vendido';
    try {
      setBusyId(p.id);
      await updateProductStatus(p.id, nextStatus);
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (p: ProductWithDetails) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir "${p.name}"? Esta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    try {
      setBusyId(p.id);
      await deleteProduct(p);
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Seo title="Gerenciar Produtos | Admin" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-espresso">Produtos</h1>
          <p className="text-cocoa text-sm mt-1">
            Cadastre, edite, pause ou marque peças como vendidas.
          </p>
        </div>
        <Link
          to="/admin/produtos/novo"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
        >
          <Plus className="w-4 h-4" />
          Nova peça
        </Link>
      </div>

      {/* Filtros + Busca */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { key: 'todos', label: 'Todos' },
              { key: 'disponivel', label: 'Disponíveis' },
              { key: 'pausados', label: 'Pausados' },
              { key: 'vendido', label: 'Vendidos' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium shrink-0 touch-target transition-colors ${
                tab === item.key
                  ? 'bg-espresso text-ivory'
                  : 'bg-surface border border-divider text-espresso hover:bg-sand'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar peça..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-surface border border-divider text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-sand" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-divider p-10 text-center space-y-3">
          <p className="font-serif text-2xl text-espresso">Nenhuma peça nesta lista</p>
          <p className="text-cocoa text-sm">
            Cadastre uma nova peça ou altere o filtro selecionado.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const isBusy = busyId === p.id;
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-surface border border-divider p-4 shadow-card flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="w-16 h-20 rounded-xl bg-sand overflow-hidden shrink-0">
                    {p.images[0] ? (
                      <img
                        src={p.images[0].public_url}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          p.status === 'vendido'
                            ? 'bg-espresso text-ivory'
                            : p.status === 'reservado'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-rose-blush text-espresso'
                        }`}
                      >
                        {STATUS_LABELS[p.status]}
                      </span>
                      {!p.is_published && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-sand text-cocoa">
                          Pausada
                        </span>
                      )}
                      <span className="text-xs text-cocoa">
                        {p.category?.name ?? 'Sem categoria'}
                      </span>
                    </div>
                    <h2 className="font-serif text-xl text-espresso truncate">{p.name}</h2>
                    <p className="text-sm font-medium text-espresso">
                      {formatCurrency(p.price_cents)}
                    </p>
                  </div>
                </div>

                {/* Ações com alvo >= 44px para celular */}
                <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-divider">
                  <Link
                    to={`/admin/produtos/${p.id}/editar`}
                    className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sand hover:bg-rose-blush text-espresso text-xs font-medium"
                  >
                    <Edit3 className="w-4 h-4" />
                    Editar
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleTogglePause(p)}
                    className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-divider hover:bg-sand text-espresso text-xs font-medium disabled:opacity-50"
                  >
                    {p.is_published ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        Publicar
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleSold(p)}
                    className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-divider hover:bg-sand text-espresso text-xs font-medium disabled:opacity-50"
                  >
                    {p.status === 'vendido' ? (
                      <>
                        <RotateCcw className="w-4 h-4" />
                        Reativar
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Marcar vendido
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(p)}
                    aria-label={`Excluir ${p.name}`}
                    className="touch-target inline-flex items-center justify-center p-2.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
