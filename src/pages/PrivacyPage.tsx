import { Seo } from '../components/Seo';

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <Seo
        title="Política de Privacidade (LGPD)"
        description="Como a Foundly trata e protege os seus dados pessoais conforme a LGPD."
      />
      <h1 className="font-serif text-4xl sm:text-5xl text-espresso">
        Política de Privacidade (LGPD)
      </h1>

      <div className="rounded-3xl bg-surface border border-divider p-7 sm:p-10 shadow-soft space-y-6 text-cocoa leading-relaxed">
        <p>
          A Foundly respeita a sua privacidade e cumpre integralmente a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
        </p>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">1. Dados coletados</h2>
          <p>
            Para processar pedidos, emitir etiquetas de entrega e confirmar pagamentos, coletamos apenas os dados estritamente necessários: nome completo, CPF, e-mail, telefone/WhatsApp e endereço de entrega.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">2. Uso e compartilhamento</h2>
          <p>
            Seus dados não são vendidos nem compartilhados para fins publicitários de terceiros. Eles são utilizados exclusivamente com os parceiros indispensáveis à operação da sua compra (processamento de pagamento e cálculo/envio de frete).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-espresso">3. Armazenamento e direitos do titular</h2>
          <p>
            Você pode solicitar a confirmação, atualização ou exclusão dos seus dados pessoais a qualquer momento através da nossa página de Contato, respeitados os prazos legais de guarda fiscal.
          </p>
        </section>
      </div>
    </div>
  );
}
