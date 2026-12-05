import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useBag } from '../contexts/BagContext';
import { formatCurrency } from '../lib/format';
import { formatCpf, formatPhone, isValidCpf, isValidEmail, isValidPhone } from '../lib/validators';

interface Reservation {
  number: number;
  total: number;
  expiresAt: string;
  serverTime: string;
}

export function CheckoutPage() {
  const { items, subtotalCents } = useBag();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reservation, setReservation] = useState<Reservation>();
  const [remaining, setRemaining] = useState(0);
  const attempt = useRef<{ fingerprint: string; id: string }>();
  const submitting = useRef(false);

  useEffect(() => {
    if (!reservation) return;
    const duration = Date.parse(reservation.expiresAt) - Date.parse(reservation.serverTime);
    const started = performance.now();
    const tick = () => setRemaining(Math.max(0, Math.ceil((duration - (performance.now() - started)) / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [reservation]);

  async function reserve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const phone = String(form.get('phone') ?? '');
    const cpf = String(form.get('cpf') ?? '');
    if (name.length < 3 || !isValidEmail(email) || !isValidPhone(phone) || !isValidCpf(cpf)) {
      setError('Confira seu nome, e-mail, telefone e CPF.');
      return;
    }

    const payload = { name, email, phone, cpf, items: items.map(({ id, price_cents }) => ({ id, price: price_cents })) };
    const fingerprint = JSON.stringify(payload);
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, id: crypto.randomUUID() };
    }
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/.netlify/functions/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId: attempt.current.id }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.retryWithNewId) attempt.current = undefined;
        setError(result.error ?? 'Não foi possível reservar agora.');
        return;
      }
      setRemaining(Math.max(0, Math.ceil((Date.parse(result.expiresAt) - Date.parse(result.serverTime)) / 1000)));
      setReservation(result);
    } catch {
      setError('Não foi possível confirmar a reserva. Tente novamente.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const input = 'mt-1 min-h-11 w-full rounded-xl border border-divider bg-surface px-3 text-base text-espresso';
  const action = 'touch-target inline-flex items-center justify-center rounded-full bg-rose-cta px-5 py-3 font-medium text-white hover:bg-rose-cta-hover disabled:opacity-60';
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;

  return (
    <section className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 font-serif text-4xl text-espresso">Finalizar pedido</h1>
      {import.meta.env.VITE_FOUNDLY_CHECKOUT_TEST !== 'true' ? (
        <p>O checkout estará disponível em breve.</p>
      ) : reservation ? (
        <div className="space-y-3 rounded-2xl border border-divider bg-surface p-5">
          <h2 className="font-serif text-3xl">{remaining > 0 ? 'Peças reservadas' : 'Reserva encerrada'}</h2>
          <p>Pedido nº {reservation.number} · {formatCurrency(reservation.total)}</p>
          {remaining > 0 && <p>Tempo restante <span role="timer">{countdown}</span></p>}
          <p>Esta é uma reserva de teste para retirada em mãos. Nenhuma cobrança foi realizada.</p>
          {remaining === 0 && (
            <button type="button" className={action} onClick={() => { attempt.current = undefined; setReservation(undefined); }}>
              Tentar novamente
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <p>Sua sacola está vazia. <Link className="underline" to="/catalogo">Ver catálogo</Link></p>
      ) : (
        <form onSubmit={reserve} className="space-y-4 rounded-2xl border border-divider bg-surface p-5">
          <p>Teste de reserva por 15 minutos para retirada em mãos. Use dados fictícios.</p>
          <ul className="space-y-2 border-y border-divider py-3">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{item.name}</span>
                <span className="shrink-0">{formatCurrency(item.price_cents)}</span>
              </li>
            ))}
          </ul>
          <label className="block">Nome completo<input className={input} name="name" required maxLength={120} /></label>
          <label className="block">E-mail<input className={input} name="email" required type="email" maxLength={254} /></label>
          <label className="block">Telefone<input className={input} name="phone" required type="tel" onChange={(e) => { e.currentTarget.value = formatPhone(e.currentTarget.value); }} /></label>
          <label className="block">CPF<input className={input} name="cpf" required inputMode="numeric" onChange={(e) => { e.currentTarget.value = formatCpf(e.currentTarget.value); }} /></label>
          <p className="font-semibold">Total {formatCurrency(subtotalCents)}</p>
          {error && <p role="alert" className="text-espresso">{error}</p>}
          <button type="submit" className={action} disabled={busy}>{busy ? 'Reservando…' : 'Reservar peças'}</button>
        </form>
      )}
    </section>
  );
}

