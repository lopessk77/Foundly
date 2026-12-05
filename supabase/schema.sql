-- ============================================================================
-- Foundly E-commerce — Schema Supabase (Postgres + RLS + Storage + RPC)
-- Execute este arquivo no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- Extensões úteis
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Perfis (profiles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  cpf TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cria perfil automaticamente ao cadastrar usuário no Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email,
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Função auxiliar para checar se o usuário logado é admin (evita recursão no RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Categorias (categories)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.categories (name, slug, description, display_order) VALUES
  ('Moda', 'moda', 'Roupas únicas, casacos, vestidos e peças atemporais.', 1),
  ('Casa', 'casa', 'Objetos de decoração, cerâmicas, louças e achados especiais.', 2),
  ('Eletrônicos', 'eletronicos', 'Dispositivos testados e bem cuidados.', 3),
  ('Beleza', 'beleza', 'Perfumes, cuidados e itens selecionados.', 4),
  ('Livros', 'livros', 'Edições especiais, literatura e arte.', 5),
  ('Acessórios', 'acessorios', 'Bolsas, joias, lenços, óculos e cintos.', 6),
  ('Outros', 'outros', 'Garimpos raros e curiosidades.', 7)
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Produtos (products) — Cada produto é peça única (qtd 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  price_cents INT NOT NULL CHECK (price_cents > 0),
  condition TEXT NOT NULL CHECK (
    condition IN ('Novo com etiqueta', 'Seminovo impecável', 'Bom estado', 'Vintage')
  ),
  size_measurements TEXT NOT NULL DEFAULT '',
  weight_grams INT NOT NULL DEFAULT 300 CHECK (weight_grams > 0),
  box_size TEXT NOT NULL DEFAULT 'pequena' CHECK (box_size IN ('pequena', 'media', 'grande')),
  status TEXT NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel', 'reservado', 'vendido')),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  reserved_until TIMESTAMPTZ,
  reserved_order_id UUID,
  sold_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_catalog
  ON public.products (is_published, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category
  ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_reserved_until
  ON public.products (reserved_until)
  WHERE status = 'reservado';

-- ----------------------------------------------------------------------------
-- 4. Imagens dos Produtos (product_images)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product
  ON public.product_images (product_id, position ASC);

-- ----------------------------------------------------------------------------
-- 5. Pedidos (orders) e Itens do Pedido (order_items)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number SERIAL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_cpf TEXT NOT NULL,
  shipping_method TEXT NOT NULL DEFAULT 'melhor_envio' CHECK (
    shipping_method IN ('melhor_envio', 'retirada')
  ),
  shipping_service_name TEXT,
  shipping_cost_cents INT NOT NULL DEFAULT 0 CHECK (shipping_cost_cents >= 0),
  subtotal_cents INT NOT NULL CHECK (subtotal_cents >= 0),
  total_cents INT NOT NULL CHECK (total_cents >= 0),
  shipping_zip TEXT,
  shipping_street TEXT,
  shipping_number TEXT,
  shipping_complement TEXT,
  shipping_neighborhood TEXT,
  shipping_city TEXT,
  shipping_state TEXT,
  status TEXT NOT NULL DEFAULT 'aguardando_pagamento' CHECK (
    status IN ('aguardando_pagamento', 'pago', 'enviado', 'entregue', 'cancelado', 'expirado')
  ),
  payment_provider TEXT,
  payment_id TEXT,
  tracking_code TEXT,
  melhor_envio_order_id TEXT,
  reservation_expires_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON public.orders (customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  price_cents INT NOT NULL CHECK (price_cents > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Impede compra duplicada no banco: apenas um item ativo por produto único
CREATE UNIQUE INDEX IF NOT EXISTS idx_order_items_unique_active_product
  ON public.order_items (product_id)
  WHERE is_active = TRUE;

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated ON public.products;
CREATE TRIGGER trg_products_updated
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated ON public.orders;
CREATE TRIGGER trg_orders_updated
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Regras de Reserva (15 min), Liberação e Confirmação Atômica
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.release_expired_reservations()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT := 0;
BEGIN
  -- Libera produtos cuja reserva de 15 min expirou
  WITH expired_products AS (
    UPDATE public.products
    SET status = 'disponivel',
        reserved_until = NULL,
        reserved_order_id = NULL
    WHERE status = 'reservado'
      AND reserved_until IS NOT NULL
      AND reserved_until < NOW()
    RETURNING id
  )
  SELECT COUNT(*) INTO v_count FROM expired_products;

  -- Marca pedidos pendentes expirados e desativa seus itens para permitir nova compra
  WITH expired_orders AS (
    UPDATE public.orders
    SET status = 'expirado'
    WHERE status = 'aguardando_pagamento'
      AND reservation_expires_at IS NOT NULL
      AND reservation_expires_at < NOW()
    RETURNING id
  )
  UPDATE public.order_items oi
  SET is_active = FALSE
  FROM expired_orders eo
  WHERE oi.order_id = eo.id
    AND oi.is_active = TRUE;

  RETURN v_count;
END;
$$;

-- Função atômica para reservar produtos no checkout (lock pessimista FOR UPDATE)
CREATE OR REPLACE FUNCTION public.reserve_products_for_order(
  p_order_id UUID,
  p_product_ids UUID[]
)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expires_at TIMESTAMPTZ := NOW() + INTERVAL '15 minutes';
  v_pid UUID;
  v_product RECORD;
BEGIN
  PERFORM public.release_expired_reservations();

  FOREACH v_pid IN ARRAY p_product_ids LOOP
    SELECT id, name, status, is_published, reserved_until
    INTO v_product
    FROM public.products
    WHERE id = v_pid
    FOR UPDATE;

    IF NOT FOUND OR v_product.is_published = FALSE THEN
      RAISE EXCEPTION 'Produto indisponível para compra.';
    END IF;

    IF v_product.status = 'vendido' THEN
      RAISE EXCEPTION 'A peça "%" já foi vendida.', v_product.name;
    END IF;

    IF v_product.status = 'reservado' AND v_product.reserved_until >= NOW() THEN
      RAISE EXCEPTION 'A peça "%" está reservada no momento.', v_product.name;
    END IF;

    UPDATE public.products
    SET status = 'reservado',
        reserved_until = v_expires_at,
        reserved_order_id = p_order_id
    WHERE id = v_pid;
  END LOOP;

  RETURN v_expires_at;
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "Usuário lê próprio perfil ou admin lê todos" ON public.profiles;
CREATE POLICY "Usuário lê próprio perfil ou admin lê todos"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Usuário atualiza próprio perfil (sem mudar role)" ON public.profiles;
CREATE POLICY "Usuário atualiza próprio perfil (sem mudar role)"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin gerencia todos os perfis" ON public.profiles;
CREATE POLICY "Admin gerencia todos os perfis"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CATEGORIES
DROP POLICY IF EXISTS "Público lê categorias" ON public.categories;
CREATE POLICY "Público lê categorias"
  ON public.categories FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Somente admin escreve em categorias" ON public.categories;
CREATE POLICY "Somente admin escreve em categorias"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PRODUCTS
DROP POLICY IF EXISTS "Público lê apenas produtos publicados" ON public.products;
CREATE POLICY "Público lê apenas produtos publicados"
  ON public.products FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Somente admin insere produtos" ON public.products;
CREATE POLICY "Somente admin insere produtos"
  ON public.products FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Somente admin atualiza produtos" ON public.products;
CREATE POLICY "Somente admin atualiza produtos"
  ON public.products FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Somente admin exclui produtos" ON public.products;
CREATE POLICY "Somente admin exclui produtos"
  ON public.products FOR DELETE
  USING (public.is_admin());

-- PRODUCT_IMAGES
DROP POLICY IF EXISTS "Público lê imagens de produtos publicados" ON public.product_images;
CREATE POLICY "Público lê imagens de produtos publicados"
  ON public.product_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id
        AND (p.is_published = TRUE OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Somente admin escreve imagens" ON public.product_images;
CREATE POLICY "Somente admin escreve imagens"
  ON public.product_images FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ORDERS
DROP POLICY IF EXISTS "Admin lê todos os pedidos e cliente lê os seus" ON public.orders;
CREATE POLICY "Admin lê todos os pedidos e cliente lê os seus"
  ON public.orders FOR SELECT
  USING (public.is_admin() OR (auth.uid() IS NOT NULL AND user_id = auth.uid()));

DROP POLICY IF EXISTS "Somente admin escreve em pedidos" ON public.orders;
CREATE POLICY "Somente admin escreve em pedidos"
  ON public.orders FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ORDER_ITEMS
DROP POLICY IF EXISTS "Admin lê todos itens e cliente lê os seus" ON public.order_items;
CREATE POLICY "Admin lê todos itens e cliente lê os seus"
  ON public.order_items FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND auth.uid() IS NOT NULL
        AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Somente admin escreve em itens de pedido" ON public.order_items;
CREATE POLICY "Somente admin escreve em itens de pedido"
  ON public.order_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Storage Bucket para fotos dos produtos
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Imagens de produtos são públicas para leitura" ON storage.objects;
CREATE POLICY "Imagens de produtos são públicas para leitura"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Somente admin faz upload de imagens" ON storage.objects;
CREATE POLICY "Somente admin faz upload de imagens"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Somente admin atualiza imagens" ON storage.objects;
CREATE POLICY "Somente admin atualiza imagens"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Somente admin remove imagens" ON storage.objects;
CREATE POLICY "Somente admin remove imagens"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'product-images' AND public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. Tornar Cristiane administradora (execute após criar a conta dela no Auth)
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'cristiane@exemplo.com';
-- ----------------------------------------------------------------------------
