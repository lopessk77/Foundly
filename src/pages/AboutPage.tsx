import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <Seo
        title="Sobre a Foundly"
        description="Conheça a história da Foundly e a curadoria de peças únicas feita por Cristiane."
      />

      <div className="text-center space-y-4">
        <span className="inline-block px-3.5 py-1 rounded-full bg-rose-blush text-rose-cta text-xs font-medium uppercase tracking-wider">
          Nossa história
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-espresso">
          Garimpar é dar uma nova vida ao que merece continuar
        </h1>
      </div>

      <div className="rounded-3xl bg-surface border border-divider p-7 sm:p-12 shadow-soft space-y-6 text-cocoa leading-relaxed">
        <p>
          A <strong className="text-espresso font-medium">Foundly</strong> nasceu do olhar atento e apaixonado de <strong className="text-espresso font-medium">Cristiane</strong> por peças com personalidade — roupas bem cortadas, objetos de casa cheios de charme, acessórios atemporais, livros e achados raros que carregam história.
        </p>
        <p>
          Aqui não trabalhamos com produção em massa. Cada peça publicada no catálogo existe em <strong className="text-espresso font-medium">quantidade única</strong>, passa por uma curadoria cuidadosa, é higienizada, conferida nos mínimos detalhes e fotografada com transparência para que você saiba exatamente o que está levando para casa.
        </p>
        <p>
          Acreditamos em um consumo mais gentil, bonito e consciente: quando você adota um garimpo, valoriza materiais duradouros e transforma o seu estilo com autenticidade.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          <Link
            to="/catalogo"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
          >
            Explorar garimpos
          </Link>
          <Link
            to="/contato"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-divider bg-ivory text-espresso hover:bg-sand transition-colors touch-target"
          >
            Falar com a Cristiane
          </Link>
        </div>
      </div>
    </div>
  );
}
