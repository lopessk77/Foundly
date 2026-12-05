import { createClient } from '@supabase/supabase-js';

export const config = { schedule: '* * * * *' };

export default async function expireCheckouts() {
  const url = process.env.VITE_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.FOUNDLY_CHECKOUT_TEST !== 'true' || !url || !secret) return;
  const db = createClient(url, secret, { auth: { persistSession: false } });
  const { error } = await db.rpc('expire_pickup_checkouts');
  if (error) throw new Error('Falha ao liberar as reservas vencidas.');
}

