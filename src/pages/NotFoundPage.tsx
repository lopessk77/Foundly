import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <Seo title="Página não encontrada" />
      <p className="text-sm uppercase tracking-widest text-rose-cta font-medium">Erro 404</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-espresso">
        Este garimpo não foi encontrado
      </h1>
      <p className="text-cocoa">
        O endereço que você acessou pode ter mudado ou não existe mais. Que tal explorar outras peças únicas da loja?
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
        >
          Voltar para a Foundly
        </Link>
      </div>
    </div>
  );
}
