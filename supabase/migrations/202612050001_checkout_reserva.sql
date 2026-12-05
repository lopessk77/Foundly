BEGIN;

REVOKE EXECUTE ON FUNCTION public.reserve_products_for_order(uuid, uuid[])
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.release_expired_reservations()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_products_for_order(uuid, uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_expired_reservations() TO service_role;

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS checkout_request_hash text;

CREATE OR REPLACE FUNCTION public.start_pickup_checkout(
  p_request_id uuid, p_request_hash text, p_customer jsonb, p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  existing_order public.orders%ROWTYPE;
  product public.products%ROWTYPE;
  item record;
  subtotal integer := 0;
  expires_at timestamptz;
BEGIN
  -- Serializa checkouts deste garimpo e suas tentativas de repetição.
  PERFORM pg_advisory_xact_lock(479663, 1);
  SELECT * INTO existing_order FROM public.orders WHERE id = p_request_id;
  IF FOUND THEN
    IF existing_order.checkout_request_hash IS DISTINCT FROM p_request_hash THEN
      RAISE EXCEPTION USING MESSAGE = 'CHECKOUT_REQUEST_CONFLICT';
    END IF;
    IF existing_order.status <> 'aguardando_pagamento'
       OR existing_order.reservation_expires_at <= clock_timestamp() THEN
      RAISE EXCEPTION USING MESSAGE = 'CHECKOUT_EXPIRED';
    END IF;
  ELSE
    PERFORM public.release_expired_reservations();
    IF jsonb_array_length(p_items) NOT BETWEEN 1 AND 30 THEN
      RAISE EXCEPTION USING MESSAGE = 'CHECKOUT_INVALID_ITEMS';
    END IF;

    FOR item IN SELECT * FROM jsonb_to_recordset(p_items) AS i(id uuid, price integer) ORDER BY id LOOP
      SELECT * INTO product FROM public.products WHERE id = item.id FOR UPDATE;
      IF NOT FOUND OR NOT product.is_published OR product.status <> 'disponivel' THEN
        RAISE EXCEPTION USING MESSAGE = 'CHECKOUT_UNAVAILABLE';
      END IF;
      IF product.price_cents IS DISTINCT FROM item.price THEN
        RAISE EXCEPTION USING MESSAGE = 'CHECKOUT_PRICE_CHANGED';
      END IF;
      subtotal := subtotal + product.price_cents;
    END LOOP;

    expires_at := clock_timestamp() + interval '15 minutes';
    INSERT INTO public.orders (
      id, checkout_request_hash, customer_name, customer_email, customer_phone, customer_cpf,
      shipping_method, subtotal_cents, total_cents, reservation_expires_at
    ) VALUES (
      p_request_id, p_request_hash, p_customer->>'name', p_customer->>'email',
      p_customer->>'phone', p_customer->>'cpf', 'retirada', subtotal, subtotal, expires_at
    ) RETURNING * INTO existing_order;

    INSERT INTO public.order_items (order_id, product_id, product_name, price_cents)
    SELECT p_request_id, p.id, p.name, p.price_cents
    FROM jsonb_to_recordset(p_items) AS i(id uuid) JOIN public.products p ON p.id = i.id;

    UPDATE public.products
    SET status = 'reservado', reserved_until = expires_at, reserved_order_id = p_request_id
    WHERE id IN (SELECT id FROM jsonb_to_recordset(p_items) AS i(id uuid));
  END IF;
  RETURN jsonb_build_object('number', existing_order.order_number, 'total', existing_order.total_cents,
    'expiresAt', existing_order.reservation_expires_at, 'serverTime', clock_timestamp());
END;
$$;

REVOKE EXECUTE ON FUNCTION public.start_pickup_checkout(uuid, text, jsonb, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_pickup_checkout(uuid, text, jsonb, jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.expire_pickup_checkouts()
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(479663, 1);
  RETURN public.release_expired_reservations();
END;
$$;
REVOKE EXECUTE ON FUNCTION public.expire_pickup_checkouts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_pickup_checkouts() TO service_role;
COMMIT;

