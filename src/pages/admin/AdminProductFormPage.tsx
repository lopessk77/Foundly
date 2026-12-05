import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, Camera, ImagePlus, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCategories } from '../../lib/catalogService';
import {
  deleteProductImage,
  fetchAdminProductById,
  reorderProductImages,
  saveProduct,
  uploadProductImages,
} from '../../lib/adminService';
import {
  BOX_LABELS,
  formatCentsForInput,
  parseCurrencyInputToCents,
  PRODUCT_CONDITIONS,
} from '../../lib/format';
import { compressProductImage, type CompressedImageResult } from '../../lib/imageCompression';
import { getFriendlyErrorMessage } from '../../lib/errors';
import type {
  BoxSize,
  Category,
  ProductCondition,
  ProductImage,
  ProductStatus,
} from '../../types/database';
import { Seo } from '../../components/Seo';

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceText, setPriceText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Seminovo impecável');
  const [sizeMeasurements, setSizeMeasurements] = useState('');
  const [weightGrams, setWeightGrams] = useState('350');
  const [boxSize, setBoxSize] = useState<BoxSize>('pequena');
  const [status, setStatus] = useState<ProductStatus>('disponivel');
  const [isPublished, setIsPublished] = useState(true);

  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [newImages, setNewImages] = useState<CompressedImageResult[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const cats = await fetchCategories();
        if (!active) return;
        setCategories(cats);
        if (cats.length > 0 && !categoryId) {
          setCategoryId(cats[0].id);
        }

        if (id) {
          const prod = await fetchAdminProductById(id);
          if (!active) return;
          if (!prod) {
            setError('Peça não encontrada.');
            return;
          }
          setName(prod.name);
          setDescription(prod.description);
          setPriceText(formatCentsForInput(prod.price_cents));
          setCategoryId(prod.category_id);
          setCondition(prod.condition);
          setSizeMeasurements(prod.size_measurements);
          setWeightGrams(String(prod.weight_grams));
          setBoxSize(prod.box_size);
          setStatus(prod.status);
          setIsPublished(prod.is_published);
          setExistingImages(prod.images);
        }
      } catch (err) {
        if (active) setError(getFriendlyErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    try {
      setCompressing(true);
      setError(null);
      const compressed: CompressedImageResult[] = [];
      for (const file of files) {
        compressed.push(await compressProductImage(file));
      }
      setNewImages((prev) => [...prev, ...compressed]);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Não foi possível processar uma das fotos.'));
    } finally {
      setCompressing(false);
    }
  };

  const handleRemoveNewImage = (index: number) => {
    setNewImages((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleRemoveExistingImage = async (img: ProductImage) => {
    try {
      await deleteProductImage(img);
      setExistingImages((prev) => prev.filter((item) => item.id !== img.id));
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  };

  const handleMakeCoverExisting = async (index: number) => {
    if (index === 0) return;
    const next = [...existingImages];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    setExistingImages(next);
    try {
      await reorderProductImages(next);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  };

  const handlePriceChange = (raw: string) => {
    const cents = parseCurrencyInputToCents(raw);
    setPriceText(cents ? formatCentsForInput(cents) : '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const priceCents = parseCurrencyInputToCents(priceText);
    const weight = parseInt(weightGrams, 10);

    if (name.trim().length < 3) {
      setError('Informe um nome com pelo menos 3 caracteres.');
      return;
    }
    if (!categoryId) {
      setError('Selecione uma categoria.');
      return;
    }
    if (priceCents <= 0) {
      setError('Informe um preço válido maior que zero.');
      return;
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      setError('Informe o peso aproximado em gramas (ex.: 350).');
      return;
    }

    try {
      setSaving(true);
      const productId = await saveProduct({
        id,
        name,
        description,
        price_cents: priceCents,
        category_id: categoryId,
        condition,
        size_measurements: sizeMeasurements,
        weight_grams: weight,
        box_size: boxSize,
        status,
        is_published: isPublished,
      });

      if (newImages.length > 0) {
        await uploadProductImages(
          productId,
          newImages.map((item) => item.file),
          existingImages.length
        );
      }

      navigate('/admin/produtos');
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Não foi possível salvar a peça.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-52 bg-sand rounded-full" />
        <div className="h-96 bg-sand rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Seo title={isEditing ? 'Editar peça | Admin' : 'Nova peça | Admin'} />

      <div className="space-y-2">
        <Link
          to="/admin/produtos"
          className="inline-flex items-center gap-1.5 text-sm text-cocoa hover:text-espresso py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para produtos
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl text-espresso">
          {isEditing ? 'Editar peça única' : 'Cadastrar nova peça'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Fotos (com suporte à câmera do celular e compressão automática) */}
        <section className="rounded-3xl bg-surface border border-divider p-5 sm:p-6 shadow-card space-y-4">
          <div>
            <h2 className="font-serif text-2xl text-espresso">Fotos da peça</h2>
            <p className="text-xs text-cocoa mt-0.5">
              As fotos são comprimidas automaticamente para carregar rápido no celular.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white text-sm font-medium cursor-pointer transition-colors">
              <Camera className="w-4 h-4" />
              Tirar foto
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => void handleFilesSelected(e)}
                className="sr-only"
              />
            </label>

            <label className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-divider bg-surface hover:bg-sand text-espresso text-sm font-medium cursor-pointer transition-colors">
              <ImagePlus className="w-4 h-4" />
              Escolher da galeria
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleFilesSelected(e)}
                className="sr-only"
              />
            </label>
          </div>

          {compressing && (
            <p className="text-sm text-rose-cta">Otimizando fotos selecionadas...</p>
          )}

          {(existingImages.length > 0 || newImages.length > 0) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {existingImages.map((img, idx) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-sand border border-divider"
                >
                  <img
                    src={img.public_url}
                    alt={`Foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-ivory/95 text-[11px] font-medium text-espresso">
                      Capa
                    </span>
                  )}
                  <div className="absolute bottom-2 right-2 flex gap-1.5">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMakeCoverExisting(idx)}
                        title="Definir como capa"
                        aria-label="Definir como foto de capa"
                        className="w-9 h-9 rounded-full bg-ivory/95 text-espresso flex items-center justify-center shadow"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleRemoveExistingImage(img)}
                      aria-label="Remover foto"
                      className="w-9 h-9 rounded-full bg-ivory/95 text-red-700 flex items-center justify-center shadow"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {newImages.map((item, idx) => (
                <div
                  key={item.previewUrl}
                  className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-sand border border-rose-soft/40"
                >
                  <img
                    src={item.previewUrl}
                    alt={`Nova foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-rose-blush text-[11px] font-medium text-espresso">
                    {(item.compressedBytes / 1024).toFixed(0)} KB
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveNewImage(idx)}
                    aria-label="Remover nova foto"
                    className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-ivory/95 text-red-700 flex items-center justify-center shadow"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Dados principais */}
        <section className="rounded-3xl bg-surface border border-divider p-5 sm:p-6 shadow-card space-y-4">
          <div>
            <label htmlFor="prod-nome" className="block text-sm font-medium mb-1">
              Nome da peça *
            </label>
            <input
              id="prod-nome"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Casaco de lã xadrez vintage"
              className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-preco" className="block text-sm font-medium mb-1">
                Preço (R$) *
              </label>
              <input
                id="prod-preco"
                type="text"
                inputMode="numeric"
                required
                value={priceText}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-sm font-medium mb-1">
                Categoria *
              </label>
              <select
                id="prod-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-condicao" className="block text-sm font-medium mb-1">
                Condição *
              </label>
              <select
                id="prod-condicao"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductCondition)}
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              >
                {PRODUCT_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-tamanho" className="block text-sm font-medium mb-1">
                Tamanho / Medidas
              </label>
              <input
                id="prod-tamanho"
                type="text"
                value={sizeMeasurements}
                onChange={(e) => setSizeMeasurements(e.target.value)}
                placeholder="Ex.: M · Busto 94cm · Comp. 62cm"
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-sm font-medium mb-1">
              Descrição
            </label>
            <textarea
              id="prod-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Conte detalhes do tecido, estado de conservação, história da peça..."
              className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base focus:outline-none focus:border-rose-soft"
            />
          </div>
        </section>

        {/* Frete e Status */}
        <section className="rounded-3xl bg-surface border border-divider p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-serif text-2xl text-espresso">Envio e disponibilidade</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-peso" className="block text-sm font-medium mb-1">
                Peso aproximado (gramas) *
              </label>
              <input
                id="prod-peso"
                type="number"
                min="1"
                inputMode="numeric"
                required
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              />
            </div>

            <div>
              <label htmlFor="prod-caixa" className="block text-sm font-medium mb-1">
                Tamanho da caixa *
              </label>
              <select
                id="prod-caixa"
                value={boxSize}
                onChange={(e) => setBoxSize(e.target.value as BoxSize)}
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              >
                {(['pequena', 'media', 'grande'] as BoxSize[]).map((b) => (
                  <option key={b} value={b}>
                    {BOX_LABELS[b]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
            <div>
              <label htmlFor="prod-status" className="block text-sm font-medium mb-1">
                Status da peça
              </label>
              <select
                id="prod-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
              >
                <option value="disponivel">Disponível</option>
                <option value="vendido">Vendido</option>
              </select>
            </div>

            <label className="flex items-center gap-3 pt-4 sm:pt-6 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-5 h-5 accent-[rgb(var(--foundly-cta))] rounded"
              />
              <span className="text-sm font-medium text-espresso">
                Publicada na vitrine pública
              </span>
            </label>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={saving || compressing}
            className="px-8 py-3.5 rounded-full bg-rose-cta hover:bg-rose-cta-hover disabled:opacity-60 text-white font-medium transition-colors touch-target"
          >
            {saving ? 'Salvando peça...' : isEditing ? 'Salvar alterações' : 'Publicar peça'}
          </button>
          <Link
            to="/admin/produtos"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-divider bg-surface text-espresso hover:bg-sand transition-colors touch-target"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
