import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { isValidCpf, isValidEmail, isValidPhone, onlyDigits } from '../../src/lib/validators';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const errors: Record<string, string> = {
  CHECKOUT_UNAVAILABLE: 'Uma peça ficou indisponível. Atualize sua sacola.',
  CHECKOUT_PRICE_CHANGED: 'O preço de uma peça mudou. Remova e adicione a peça novamente.',
  CHECKOUT_EXPIRED: 'A reserva expirou. Inicie uma nova tentativa.',
  CHECKOUT_REQUEST_CONFLICT: 'Inicie uma nova tentativa de reserva.',
};

export default async function checkout(request: Request) {
  const reply = (body: object, status = 200) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  const url = process.env.VITE_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (request.method !== 'POST') return reply({ error: 'Método indisponível.' }, 405);
  if (process.env.FOUNDLY_CHECKOUT_TEST !== 'true' || !url || !secret) {
    return reply({ error: 'O checkout de teste ainda está em configuração.' }, 503);
  }

  try {
    const raw = await request.text();
    if (raw.length > 10000) return reply({ error: 'Pedido inválido.' }, 413);
    const data = JSON.parse(raw);
    const { requestId, items } = data ?? {};
    if (typeof requestId !== 'string' || !uuid.test(requestId) ||
        !Array.isArray(items) || items.length < 1 || items.length > 30 ||
        items.some((item) => typeof item?.id !== 'string' || !uuid.test(item.id) ||
          !Number.isSafeInteger(item.price) || item.price < 1 || item.price > 2147483647)) {
      return reply({ error: 'Revise as peças da sacola.' }, 400);
    }

    const products = items.map(({ id, price }) => ({ id: (id as string).toLowerCase(), price }))
      .sort((a, b) => a.id.localeCompare(b.id));
    if (new Set(products.map(({ id }) => id)).size !== products.length) {
      return reply({ error: 'Revise as peças da sacola.' }, 400);
    }

    const read = (key: string) => typeof data[key] === 'string' ? data[key].trim() as string : '';
    const name = read('name');
    const email = read('email');
    const phone = read('phone');
    const cpf = read('cpf');
    if (name.length < 3 || name.length > 120 || email.length > 254 || !isValidEmail(email) ||
        !/^[\d ().-]+$/.test(phone) || !isValidPhone(phone) ||
        !/^[\d .-]+$/.test(cpf) || !isValidCpf(cpf)) {
      return reply({ error: 'Confira o nome, e-mail, telefone e CPF.' }, 400);
    }

    const customer = { name, email: email.toLowerCase(), phone: onlyDigits(phone), cpf: onlyDigits(cpf) };
    const hash = createHash('sha256').update(JSON.stringify({ customer, products })).digest('hex');
    const db = createClient(url, secret, { auth: { persistSession: false } });
    const { data: reservation, error } = await db.rpc('start_pickup_checkout', {
      p_request_id: requestId, p_request_hash: hash, p_customer: customer, p_items: products,
    });
    if (error && Object.hasOwn(errors, error.message)) {
      return reply({ error: errors[error.message], retryWithNewId: error.message === 'CHECKOUT_EXPIRED' }, 409);
    }
    if (error?.code === '23505') return reply({ error: errors.CHECKOUT_UNAVAILABLE }, 409);
    if (error || !reservation) return reply({ error: 'Não foi possível reservar agora. Tente novamente.' }, 503);
    return reply(reservation);
  } catch (error) {
    if (error instanceof SyntaxError) return reply({ error: 'Pedido inválido.' }, 400);
    return reply({ error: 'Não foi possível reservar agora. Tente novamente.' }, 503);
  }
}

