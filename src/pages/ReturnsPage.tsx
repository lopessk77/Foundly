import { Seo } from '../components/Seo';

export function ReturnsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <Seo
        title="Trocas e Devoluções"
        description="Política de trocas, arrependimento e devoluções da loja Foundly."
      />
      <h1 className="font-serif text-4xl sm:text-5xl text-espresso">Trocas e devoluções</h1>

      <div className="rounded-3xl bg-surface border border-divider p-7 sm:p-10 shadow-soft space-y-6 text-cocoa leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">1. Direito de arrependimento (7 dias)</h2>
          <p>
            Conforme o Código de Defesa do Consumidor (art. 49), você tem até <strong className="text-espresso">7 dias corridos</strong> após o recebimento do pedido para solicitar a devolução por arrependimento, sem custo adicional.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">2. Particularidade das peças únicas</h2>
          <p>
            Como cada item da Foundly é uma <strong className="text-espresso">peça única</strong> (estilo garimpo/brechó), não possuímos reposição do mesmo item ou outro tamanho. Em caso de devolução, realizamos o estorno integral do valor pago ou geramos crédito para você escolher outro garimpo.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">3. Condições para devolução</h2>
          <p>
            A peça deve ser devolvida nas mesmas condições em que foi enviada, sem sinais de uso posterior, lavagem ou alteração, acompanhada da embalagem protetora original.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">4. Como solicitar</h2>
          <p>
            Entre em contato pela página de Contato informando o número do seu pedido e o motivo. Responderemos rapidamente com as instruções de postagem.
          </p>
        </section>
      </div>
    </div>
  );
}
