import { Seo } from '../components/Seo';

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <Seo
        title="Termos de Uso"
        description="Termos e condições de navegação e compra na loja Foundly."
      />
      <h1 className="font-serif text-4xl sm:text-5xl text-espresso">Termos de Uso</h1>

      <div className="rounded-3xl bg-surface border border-divider p-7 sm:p-10 shadow-soft space-y-6 text-cocoa leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">1. Natureza dos produtos</h2>
          <p>
            A Foundly comercializa peças únicas e variadas (estilo garimpo/brechó), podendo incluir itens novos, seminovos e vintage. Todas as características, medidas e estado de conservação constam na descrição de cada peça.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">2. Reserva de 15 minutos no checkout</h2>
          <p>
            Por se tratarem de peças únicas, ao iniciar o checkout o item fica reservado exclusivamente para você por até 15 minutos. Caso o pagamento não seja confirmado dentro desse prazo, a reserva expira automaticamente e a peça retorna ao catálogo como disponível.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">3. Pagamentos e envio</h2>
          <p>
            Os pedidos são enviados após a confirmação do pagamento, pelos prazos informados na modalidade de frete escolhida ou mediante agendamento de retirada quando disponível.
          </p>
        </section>
      </div>
    </div>
  );
}
