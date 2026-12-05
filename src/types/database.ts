export type ProductCondition =
  | 'Novo com etiqueta'
  | 'Seminovo impecável'
  | 'Bom estado'
  | 'Vintage';

export type BoxSize = 'pequena' | 'media' | 'grande';

export type ProductStatus = 'disponivel' | 'reservado' | 'vendido';

export type OrderStatus =
  | 'aguardando_pagamento'
  | 'pago'
  | 'enviado'
  | 'entregue'
  | 'cancelado'
  | 'expirado';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  cpf: string | null;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  public_url: string;
  position: number;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price_cents: number;
  condition: ProductCondition;
  size_measurements: string;
  weight_grams: number;
  box_size: BoxSize;
  status: ProductStatus;
  is_published: boolean;
  reserved_until: string | null;
  reserved_order_id: string | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductWithDetails extends Product {
  category: Category | null;
  images: ProductImage[];
}

export interface Order {
  id: string;
  order_number: number;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_cpf: string;
  shipping_method: 'melhor_envio' | 'retirada';
  shipping_service_name: string | null;
  shipping_cost_cents: number;
  subtotal_cents: number;
  total_cents: number;
  status: OrderStatus;
  tracking_code: string | null;
  paid_at: string | null;
  created_at: string;
}
