import { useState, type FormEvent } from 'react';
import { CheckCircle2, Instagram, MessageCircle } from 'lucide-react';
import { formatPhone, isValidEmail, isValidPhone } from '../lib/validators';
import { Seo } from '../components/Seo';

export function ContactPage() {
  const whatsapp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '5511999999999';
  const instagram =
    (import.meta.env.VITE_INSTAGRAM_HANDLE as string | undefined) ?? 'foundly.garimpo';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Informe seu nome para continuarmos.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      setError('Informe um telefone/WhatsApp válido com DDD.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Escreva uma mensagem com pelo menos 10 caracteres.');
      return;
    }

    const text = encodeURIComponent(
      `Olá Cristiane! Sou ${name.trim()} (${email.trim()}${
        phone ? `, ${phone}` : ''
      }).\n\n${message.trim()}`
    );
    setSent(true);
    window.open(`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${text}`, '_blank', 'noopener');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <Seo
        title="Contato"
        description="Fale com Cristiane pelo WhatsApp ou Instagram sobre peças da Foundly."
      />

      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <h1 className="font-serif text-4xl sm:text-5xl text-espresso">Fale com a Cristiane</h1>
        <p className="text-cocoa">
          Dúvidas sobre medidas, detalhes de alguma peça ou retirada? Será um prazer conversar com você.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 space-y-4">
          <a
            href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-3xl bg-surface border border-divider p-6 shadow-card hover:border-rose-soft transition-colors"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-11 h-11 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl text-espresso">WhatsApp</h2>
                <p className="text-xs text-cocoa">Atendimento direto com Cristiane</p>
              </div>
            </div>
            <p className="text-sm text-cocoa">
              Clique para iniciar uma conversa rápida e tirar dúvidas sobre qualquer garimpo.
            </p>
          </a>

          <a
            href={`https://instagram.com/${instagram.replace(/^@/, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-3xl bg-surface border border-divider p-6 shadow-card hover:border-rose-soft transition-colors"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-11 h-11 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center">
                <Instagram className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl text-espresso">Instagram</h2>
                <p className="text-xs text-cocoa">@{instagram.replace(/^@/, '')}</p>
              </div>
            </div>
            <p className="text-sm text-cocoa">
              Acompanhe os bastidores dos garimpos e novidades antes de todo mundo.
            </p>
          </a>
        </div>

        <div className="md:col-span-7 rounded-3xl bg-surface border border-divider p-6 sm:p-8 shadow-soft">
          <h2 className="font-serif text-2xl sm:text-3xl text-espresso mb-4">
            Enviar mensagem
          </h2>

          {sent ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-rose-cta mx-auto" />
              <p className="font-serif text-2xl text-espresso">Mensagem preparada!</p>
              <p className="text-cocoa text-sm">
                Abrimos seu WhatsApp com a mensagem pronta. Caso não tenha aberto, use o botão ao lado.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 rounded-full border border-divider text-sm text-espresso touch-target"
              >
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="contato-nome" className="block text-sm font-medium mb-1">
                  Nome *
                </label>
                <input
                  id="contato-nome"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contato-email" className="block text-sm font-medium mb-1">
                    E-mail *
                  </label>
                  <input
                    id="contato-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
                  />
                </div>
                <div>
                  <label htmlFor="contato-tel" className="block text-sm font-medium mb-1">
                    WhatsApp (opcional)
                  </label>
                  <input
                    id="contato-tel"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    placeholder="(11) 99999-9999"
                    className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contato-msg" className="block text-sm font-medium mb-1">
                  Mensagem *
                </label>
                <textarea
                  id="contato-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte qual peça despertou seu interesse..."
                  className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base focus:outline-none focus:border-rose-soft"
                />
              </div>

              {error && <p className="text-sm text-red-700">{error}</p>}

              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
              >
                Continuar no WhatsApp
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
