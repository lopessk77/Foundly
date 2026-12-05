import { supabase } from './supabase';
import { slugify } from './format';
import type {
  BoxSize,
  Category,
  ProductCondition,
  ProductImage,
  ProductStatus,
  ProductWithDetails,
} from '../types/database';

export interface AdminDashboardStats {
  availableCount: number;
  pausedCount: number;
  soldCount: number;
  ordersCount: number;
  monthSalesCents: number;
}

export interface SaveProductInput {
  id?: string;
  name: string;
  description: string;
  price_cents: number;
  category_id: string;
  condition: ProductCondition;
  size_measurements: string;
  weight_grams: number;
  box_size: BoxSize;
  status: ProductStatus;
  is_published: boolean;
}

function normalizeProduct(raw: Record<string, unknown>): ProductWithDetails {
  const images = Array.isArray(raw.images)
    ? [...(raw.images as ProductImage[])].sort((a, b) => a.position - b.position)
    : [];
  return {
    ...(raw as unknown as ProductWithDetails),
    category: (raw.category as Category | null) ?? null,
    images,
  };
}

export async function fetchAdminStats(): Promise<AdminDashboardStats> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [productsRes, ordersRes] = await Promise.all([
    supabase.from('products').select('status, is_published'),
    supabase.from('orders').select('status, total_cents, paid_at, created_at'),
  ]);

  if (productsRes.error) throw productsRes.error;
  if (ordersRes.error) throw ordersRes.error;

  const products = productsRes.data ?? [];
  const orders = ordersRes.data ?? [];

  const availableCount = products.filter(
    (p) => p.status === 'disponivel' && p.is_published
  ).length;
  const pausedCount = products.filter((p) => !p.is_published).length;
  const soldCount = products.filter((p) => p.status === 'vendido').length;

  const monthSalesCents = orders
    .filter((o) => {
      if (!['pago', 'enviado', 'entregue'].includes(o.status)) return false;
      const refDate = new Date(o.paid_at ?? o.created_at);
      return refDate >= startOfMonth;
    })
    .reduce((sum, o) => sum + (o.total_cents ?? 0), 0);

  return {
    availableCount,
    pausedCount,
    soldCount,
    ordersCount: orders.length,
    monthSalesCents,
  };
}

export async function fetchAdminProducts(): Promise<ProductWithDetails[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*), images:product_images(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => normalizeProduct(row as Record<string, unknown>));
}

export async function fetchAdminProductById(id: string): Promise<ProductWithDetails | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*), images:product_images(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeProduct(data as Record<string, unknown>);
}

export async function saveProduct(input: SaveProductInput): Promise<string> {
  const baseSlug = slugify(input.name) || 'peca-foundly';
  const suffix = Math.random().toString(36).slice(2, 6);

  if (input.id) {
    const { error } = await supabase
      .from('products')
      .update({
        name: input.name.trim(),
        description: input.description.trim(),
        price_cents: input.price_cents,
        category_id: input.category_id,
        condition: input.condition,
        size_measurements: input.size_measurements.trim(),
        weight_grams: input.weight_grams,
        box_size: input.box_size,
        status: input.status,
        is_published: input.is_published,
        sold_at: input.status === 'vendido' ? new Date().toISOString() : null,
      })
      .eq('id', input.id);

    if (error) throw error;
    return input.id;
  }

  const { data, error } = await supabase
    .from('products')
    .insert({
      name: input.name.trim(),
      slug: `${baseSlug}-${suffix}`,
      description: input.description.trim(),
      price_cents: input.price_cents,
      category_id: input.category_id,
      condition: input.condition,
      size_measurements: input.size_measurements.trim(),
      weight_grams: input.weight_grams,
      box_size: input.box_size,
      status: input.status,
      is_published: input.is_published,
      sold_at: input.status === 'vendido' ? new Date().toISOString() : null,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id as string;
}

export async function uploadProductImages(
  productId: string,
  files: File[],
  startPosition: number
): Promise<void> {
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = 'jpg';
    const path = `products/${productId}/${Date.now()}-${i}-${Math.random()
      .toString(36)
      .slice(2, 7)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(path);

    const { error: insertError } = await supabase.from('product_images').insert({
      product_id: productId,
      storage_path: path,
      public_url: urlData.publicUrl,
      position: startPosition + i,
    });

    if (insertError) throw insertError;
  }
}

export async function deleteProductImage(image: ProductImage): Promise<void> {
  await supabase.storage.from('product-images').remove([image.storage_path]);
  const { error } = await supabase.from('product_images').delete().eq('id', image.id);
  if (error) throw error;
}

export async function reorderProductImages(images: ProductImage[]): Promise<void> {
  for (let i = 0; i < images.length; i++) {
    const { error } = await supabase
      .from('product_images')
      .update({ position: i })
      .eq('id', images[i].id);
    if (error) throw error;
  }
}

export async function toggleProductPublished(id: string, nextPublished: boolean): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ is_published: nextPublished })
    .eq('id', id);
  if (error) throw error;
}

export async function updateProductStatus(id: string, status: ProductStatus): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({
      status,
      reserved_until: null,
      reserved_order_id: null,
      sold_at: status === 'vendido' ? new Date().toISOString() : null,
    })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteProduct(product: ProductWithDetails): Promise<void> {
  const paths = product.images.map((img) => img.storage_path);
  const { error } = await supabase.from('products').delete().eq('id', product.id);
  if (error) throw error;
  if (paths.length > 0) {
    await supabase.storage.from('product-images').remove(paths);
  }
}
