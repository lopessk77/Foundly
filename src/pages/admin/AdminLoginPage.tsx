import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getFriendlyErrorMessage } from '../../lib/errors';
import { isValidEmail } from '../../lib/validators';
import { Seo } from '../../components/Seo';

export function AdminLoginPage() {
  const { user, isAdmin, loading, signIn } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      await signIn(email, password);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Não foi possível entrar. Tente novamente.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-espresso flex flex-col items-center justify-center px-4 py-10">
      <Seo title="Login Administrativo" />

      <div className="w-full max-w-md rounded-3xl bg-surface border border-divider p-7 sm:p-10 shadow-soft space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block">
            <img
              src="/logo-foundly.png"
              alt="Foundly"
              className="h-12 w-auto mx-auto object-contain"
            />
          </Link>
          <div className="space-y-1">
            <h1 className="font-serif text-3xl text-espresso">Painel da Cristiane</h1>
            <p className="text-sm text-cocoa">
              Entre com sua conta administrativa para gerenciar as peças únicas da Foundly.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium mb-1.5">
              E-mail
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cristiane@foundly.com.br"
              className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
            />
          </div>

          <div>
            <label htmlFor="admin-senha" className="block text-sm font-medium mb-1.5">
              Senha
            </label>
            <input
              id="admin-senha"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-ivory border border-divider px-4 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-rose-soft"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-full bg-rose-cta hover:bg-rose-cta-hover disabled:opacity-60 text-white font-medium inline-flex items-center justify-center gap-2 transition-colors touch-target"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link
            to="/"
            className="text-sm text-cocoa hover:text-espresso underline underline-offset-4"
          >
            Voltar para a loja pública
          </Link>
        </div>
      </div>
    </div>
  );
}
