# Foundly — checkout de teste

1. Use um projeto Supabase de testes. Em um banco novo, execute primeiro `supabase/schema.sql`. Em um banco de testes que já contém o schema, prossiga para a migração.
2. Execute `supabase/migrations/202612050001_checkout_reserva.sql` no SQL Editor do projeto de testes. A migração já inclui a restrição de acesso às funções de reserva.
3. No ambiente de testes do Netlify, configure `VITE_SUPABASE_URL` para build e funções, `VITE_SUPABASE_ANON_KEY` para build e `SUPABASE_SERVICE_ROLE_KEY` somente para funções. Também configure `VITE_FOUNDLY_CHECKOUT_TEST=true` no build e `FOUNDLY_CHECKOUT_TEST=true` nas funções. Aplique um novo deploy. Mantenha as duas opções desativadas no site público.
4. Cadastre uma peça de teste. Adicione a peça à sacola e conclua o checkout com dados fictícios. Confira o número do pedido, o total e o cronômetro. No banco, confira o pedido pendente, seu item ativo e a peça reservada.
5. Em dois perfis independentes de navegador, tente reservar a mesma peça simultaneamente. Confirme que apenas um pedido foi registrado. Ao vencer o prazo de 15 minutos, confirme que a peça volta a ficar disponível. A função agendada verifica reservas vencidas a cada minuto em produção no site de testes. Em execução local, invoque manualmente a função agendada ou inicie novo checkout para acionar a limpeza.

Este fluxo testa retirada em mãos e grava pedidos sem cobrança. Use um site Netlify dedicado a testes para verificar o agendamento em um deploy de produção desse site.

