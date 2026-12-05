import { supabase } from './supabase';
import type { Category, ProductWithDetails } from '../types/database';

export interface CatalogFilters {
  search?: string;
  categorySlug?: string;
  condition?: string;
  size?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: 'recent' | 'price_asc' | 'price_desc';
  onlyAvailable?: boolean;
}

const PRODUCT_SELECT = `
  *,
  category:categories(*),
  images:product_images(*)
`;

function normalizeProduct(raw: Record<string, unknown>): ProductWithDetails {
  const images = Array.isArray(raw.images)
    ? [...(raw.images as ProductWithDetails['images'])].sort((a, b) => a.position - b.position)
    : [];

  return {
    ...(raw as unknown as ProductWithDetails),
    category: (raw.category as Category | null) ?? null,
    images,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function fetchPublishedProducts(
  filters: CatalogFilters = {}
): Promise<ProductWithDetails[]> {
  let query = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_published', true);

  if (filters.onlyAvailable) {
    query = query.eq('status', 'disponivel');
  }

  if (filters.condition) {
    query = query.eq('condition', filters.condition);
  }

  if (typeof filters.minPriceCents === 'number' && filters.minPriceCents > 0) {
    query = query.gte('price_cents', filters.minPriceCents);
  }

  if (typeof filters.maxPriceCents === 'number' && filters.maxPriceCents > 0) {
    query = query.lte('price_cents', filters.maxPriceCents);
  }

  if (filters.search && filters.search.trim()) {
    const term = filters.search.trim();
    query = query.or(
      `name.ilike.%${term}%,description.ilike.%${term}%,size_measurements.ilike.%${term}%`
    );
  }

  if (filters.size && filters.size.trim()) {
    query = query.ilike('size_measurements', `%${filters.size.trim()}%`);
  }

  if (filters.sort === 'price_asc') {
    query = query.order('price_cents', { ascending: true });
  } else if (filters.sort === 'price_desc') {
    query = query.order('price_cents', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;

  let list = (data ?? []).map((row) => normalizeProduct(row as Record<string, unknown>));

  if (filters.categorySlug) {
    list = list.filter((p) => p.category?.slug === filters.categorySlug);
  }

  return list;
}

export async function fetchProductBySlugOrId(slugOrId: string): Promise<ProductWithDetails | null> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    slugOrId
  );

  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_published', true)
    .eq(isUuid ? 'id' : 'slug', slugOrId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return normalizeProduct(data as Record<string, unknown>);
}

export async function fetchRelatedProducts(
  categoryId: string,
  excludeProductId: string
): Promise<ProductWithDetails[]> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_published', true)
    .eq('category_id', categoryId)
    .neq('id', excludeProductId)
    .eq('status', 'disponivel')
    .order('created_at', { ascending: false })
    .limit(4);

  if (error) throw error;
  return (data ?? []).map((row) => normalizeProduct(row as Record<string, unknown>));
}
