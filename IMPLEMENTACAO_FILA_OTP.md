# Acompanhamento dos requisitos: fila, OTP e confirmação

Este documento descreve o estado do código local em 21/12/2026. **(feito)** significa presente nas alterações locais; não garante que a migration ou função já esteja publicada no Supabase. **(parcial)** indica que existe uma parte, mas falta configuração, integração ou validação. **(não feito)** indica que ainda precisa ser implementado.

## Etapa iniciada em 23/12/2026 — integração Google

- Google foi habilitado no Lovable Cloud com o provedor gerenciado, sem exigir credenciais próprias do Google Cloud.
- O diálogo de entrada na fila usa `lovable.auth.signInWithOAuth`, com retorno para a página pública do restaurante e reabertura após a sessão ser reconhecida.
- O botão segue a identidade oficial do Google nos temas claro e escuro; ambos foram verificados na prévia.
- A migration `drizzle/migrations/0000_enable_google_waitlist_identity.sql` foi aplicada: identidade Google, verificação de telefone, consulta autenticada do próprio telefone e remoção da própria entrada. As definições do frontend foram regeneradas.
- A compilação passou. O login real e o retorno com uma conta Google ainda precisam ser validados: o endereço público da prévia exige acesso ao Lovable e o servidor local não atende o redirecionamento gerenciado `/~oauth`.
- Esta etapa não configura Meta/WhatsApp, envio de OTP, e-mails ou cron. Os requisitos e pendências abaixo são o levantamento histórico de 21/12/2026; esta atualização substitui o diagnóstico antigo de Google desabilitado.

## Requisitos conversados

### Cadastro e identidade

- **Requisito A — exigir login Google no autoatendimento da fila (parcial):** o diálogo solicita Google e usa o identificador Google global. Porém, o projeto Supabase ainda responde `Unsupported provider: provider is not enabled`; é preciso habilitar Google e cadastrar as credenciais OAuth no Supabase e no Google Cloud.
- **Requisito B — verificar telefone por OTP antes de entrar na fila (parcial):** a interface e as Edge Functions de envio/verificação existem, mas hoje chamam Twilio Verify por SMS. Ainda não usam o canal de menor custo escolhido: Meta WhatsApp Cloud API direta.
- **Requisito C — exigir conta Google e telefone verificado antes de cadastrar (feito no código):** a interface e a RPC `self_add_to_waitlist` fazem essa validação no fluxo de cadastro.
- **Requisito D — permitir grupos de no máximo 20 pessoas (feito no código):** campo da interface e validação no banco limitam a quantidade a 1–20.
- **Requisito E — permitir que a mesma pessoa entre simultaneamente em restaurantes diferentes, bloqueando duplicidade dentro do mesmo restaurante (feito no código):** índices únicos e validações usam identidade + `restaurant_id`.

### Fila e confirmação

- **Requisito F — remover o fluxo antigo de autoatendimento baseado em nome e token no `localStorage` (feito no código):** agora a identidade é Google; a remoção da entrada usa RPC autenticada. O restaurante pendente de OAuth volta pela URL.
- **Requisito G — permitir que o cliente remova a própria entrada (feito no código):** existe a RPC `self_remove_my_waitlist`, que confirma a identidade Google no banco.
- **Requisito H — reservar mesa compatível para o próximo grupo e enviar pedido de confirmação de presença (parcial):** existem RPCs transacionais, estados de reserva/expiração e Edge Functions de envio de e-mail. Falta configurar e validar os serviços externos e publicar as alterações.
- **Requisito I — confirmar presença dentro do prazo; expirar e oferecer a mesa ao próximo grupo quando não houver confirmação (parcial):** rota e RPCs estão no código. O processamento automático depende de cron configurado e publicado.

### OTP de menor custo e limite de consumo

- **Requisito J — usar a opção de menor custo para OTP no Brasil (não feito):** a opção escolhida é integração direta com a WhatsApp Cloud API da Meta, sem Twilio. O código atual ainda usa Twilio Verify. A taxa publicada pela Meta para OTP de autenticação entregue a um número brasileiro é R$ 0,035; o preço deve ser confirmado na conta/tabela vigente. Twilio Verify adiciona US$ 0,05 por validação bem-sucedida além da tarifa do canal. [Preços Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) · [Preços Twilio Verify](https://www.twilio.com/pt-br/verify/pricing)
- **Requisito K — criar e validar OTP com segurança no backend usando Meta direta (não feito):** como não haverá Twilio Verify, o backend deve gerar código aleatório, guardar apenas representação protegida, impor expiração e tentativas máximas, validar o código e associar a verificação ao usuário/telefone.
- **Requisito L — limitar a 100 envios de OTP por ciclo, globalmente, sem ultrapassagem simultânea (não feito):** o contador deverá ser persistente e compartilhado entre restaurantes, usuários e instâncias. Contabilizar somente mensagens aceitas pela Meta. Bloqueios anteriores à chamada, erros de validação, rejeições e falhas anteriores à aceitação não consomem cota.
- **Requisito M — criar `otp_usage` para o estado do limite e `otp_logs` para auditoria (não feito):** o texto de requisitos recebido terminou no meio da descrição de `otp_logs`; faltam os campos e eventos restantes para fechar o schema de auditoria.
- **Requisito N — bloquear envios ao atingir 100 e notificar por e-mail `luanda.rezende@hotmail.com` (não feito):** o disparo e o registro da notificação precisam ocorrer uma vez por atingimento/ciclo.
- **Requisito O — definir ciclo e liberação do limite (não feito):** falta a parte da regra que determina quando começa novo ciclo, quem pode liberar e como gravar administrador/data da liberação. Os campos sugeridos incluem `cycle_id`, `last_released_at` e `released_by`, mas a regra operacional não foi especificada no trecho recebido.
- **Requisito P — registrar entrega separada da aceitação pela Meta via webhook, se disponível (não feito):** aceite do envio e entrega efetiva são estados distintos; falta implementar webhook e validação de assinatura.
- **Requisito Q — manter proteção contra abuso por usuário/telefone/IP além do limite global (feito parcialmente):** existe RPC que aplica janelas curtas para envio e verificação usando hash do IP. Ela não substitui nem implementa a cota global de 100.

## Acessos e configurações necessárias para ativar

- **Requisito R — preparar código e migrations sem acesso ao Supabase (possível localmente):** essas mudanças podem ser desenvolvidas no repositório.
- **Requisito S — habilitar Google OAuth e URLs de retorno (não configurado):** requer acesso ao painel Supabase e às credenciais OAuth do Google Cloud. A falha atual `Unsupported provider: provider is not enabled` vem dessa configuração.
- **Requisito T — conectar à Meta (não configurado):** requer acesso ao Meta Business/Developer, número WhatsApp, token, ID do número, versão da API e template de autenticação aprovado.
- **Requisito U — aplicar migrations, configurar secrets e publicar Edge Functions (não feito):** requer permissão de deploy no projeto Supabase. Inclui credenciais da Meta, credenciais de e-mail e segredo do cron.
- **Requisito V — configurar Resend e cron de expiração (não feito/pendente de configuração):** configurar `RESEND_API_KEY`, `EMAIL_FROM`, `PUBLIC_APP_URL`, `WAITLIST_CRON_SECRET` e o agendamento descrito em `supabase/operations/setup_waitlist_cron.sql`.
- **Requisito W — validar os fluxos ponta a ponta e concorrência do limite (não feito):** ainda não foram executados testes de deploy, OAuth, OTP, concorrência, notificação, webhooks ou expiração.

## `localStorage`

- **Requisito X — não guardar token de autoatendimento nem restaurante pendente no armazenamento local (feito no código):** esses dados específicos da fila foram removidos do `localStorage`.
- **Requisito Y — manter sessão Supabase e preferência de tema (feito/continua em uso):** Supabase persiste a sessão de login no `localStorage`; a interface guarda a preferência de tema. São usos distintos do token antigo da fila.

## Desenho técnico recomendado (priorizando custo baixo)

- **Google login:** Supabase Auth com provider Google e OAuth Client ID/Secret do Google Cloud. O fluxo OAuth não cobra por login no uso normal; é necessário configurar as duas plataformas. O frontend já chama `supabase.auth.signInWithOAuth`.
- **OTP de telefone:** manter `send-phone-otp` e `verify-phone-otp` como Supabase Edge Functions, substituindo Twilio por chamada HTTPS direta à WhatsApp Cloud API. Segredos sugeridos: `META_WHATSAPP_ACCESS_TOKEN`, `META_WHATSAPP_PHONE_NUMBER_ID`, `META_GRAPH_API_VERSION`, `META_OTP_TEMPLATE_NAME` e `META_OTP_TEMPLATE_LANGUAGE`. O token fica somente nos secrets de backend, nunca no frontend.
- **Custo e alternativa gratuita:** WhatsApp OTP não é gratuito; a tarifa Meta consultada para autenticação entregue a número brasileiro é R$ 0,035. Cem entregas custariam aproximadamente R$ 3,50, antes de impostos ou alterações de tarifa. E-mail OTP pode não adicionar custo usando infraestrutura existente, mas **não confirma posse do telefone**. Não atende ao requisito se telefone verificado continuar obrigatório.
- **Geração/validação OTP:** gerar código com `crypto.getRandomValues` no backend; persistir desafio em tabela Postgres, por exemplo `waitlist_phone_otp_challenges`, contendo usuário/telefone, hash/HMAC do código, expiração curta, contador de tentativas, `consumed_at` e timestamps. Validar pelo backend, limitar reenvios/tentativas e nunca registrar código em texto puro. Reaproveitar a RPC atual de rate limit por usuário, telefone e IP.
- **Cota global concorrente:** usar Postgres como fonte de verdade. `otp_usage` terá uma linha global do ciclo. Uma RPC transacional com lock (`SELECT ... FOR UPDATE`) controla reservas em andamento para múltiplas Edge Functions. Após a resposta Meta, finaliza a reserva: se aceita, incrementa `total_sent`; se rejeitada/falhou antes da aceitação, libera a reserva sem incrementar. Definir tratamento de reservas presas por timeout e chamadas cujo resultado externo seja ambíguo.
- **Auditoria:** gravar tentativas em `otp_logs` no Postgres com ciclo, usuário, telefone mascarado/hash, timestamps, resultado (`blocked`, `provider_rejected`, `accepted`, `failed`), HTTP status, ID da mensagem Meta e estado de entrega se conhecido. Não gravar OTP, token Meta ou telefone completo nos logs.
- **Aviso administrativo:** reutilizar `supabase/functions/_shared/waitlistEmail.ts` e Resend já presente. Na cota atingida, gravar um evento único por ciclo e enviar para `luanda.rezende@hotmail.com`; manter status e retry idempotente para não duplicar notificação. A página atual do Resend informa plano gratuito de 3.000 e-mails/mês e 100/dia; configurar `RESEND_API_KEY`, `EMAIL_FROM` e domínio remetente verificado. [Planos Resend](https://resend.com/pricing)
- **E-mails de chamada/cancelamento:** continuar com Resend e o helper existente. O envio não precisa de um serviço de fila externo para o volume descrito.
- **Agendamento da fila:** usar Supabase Cron (`pg_cron`) para chamar `process-waitlist-expirations`, e `pg_net`/Vault para chamada HTTP autenticada da Edge Function. Isso aproveita Postgres e Supabase já usados no projeto em vez de adicionar Redis/BullMQ ou um scheduler pago. Conferir limites do plano Supabase. [Supabase Cron](https://supabase.com/docs/guides/cron) · [Agendar Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions)
- **Webhook de entrega:** criar Edge Function para callbacks da Meta; verificar assinatura com `META_APP_SECRET`, validar o desafio de configuração e correlacionar o `wamid` com `otp_logs`. A aceitação da API conta para o limite; entregue/falhou é estado separado.
- **Aplicação/deploy:** migrations ficam em `supabase/migrations`; secrets ficam no Supabase Secrets/Vault; funções são publicadas com Supabase CLI; Google provider, número/template e webhook são configurados nos painéis Supabase/Google/Meta. É possível preparar código e migrations sem acesso ao Supabase; ativar em produção exige credenciais e acesso de deploy.

### O que é gratuito e o que não é

- **Sem novo fornecedor:** tabelas, RPCs transacionais, desafios OTP, auditoria e rate limits podem usar Postgres/Supabase existentes.
- **Gratuito dentro de limites do plano:** Resend tem plano gratuito para e-mail; Google OAuth não cobra por login no uso normal. Verificar limites e condições vigentes de cada conta.
- **Não gratuito mantendo telefone verificado:** WhatsApp Cloud API cobra por template OTP entregue; SMS também tem custo de canal/provedor. Não há confirmação remota da posse do telefone com custo garantidamente zero sem trocar esse requisito.
- **Escolha alinhada a gastar menos:** Meta Cloud API direta + backend Supabase/Postgres para OTP; Resend no plano gratuito para e-mails; Supabase Cron para processamento agendado. Isso evita a taxa adicional do Twilio Verify, embora exija implementar o ciclo OTP com segurança.

## Referências técnicas

- [Meta WhatsApp Business Platform: preços](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- [Twilio Verify: preços](https://www.twilio.com/pt-br/verify/pricing)
- [Twilio SMS no Brasil](https://www.twilio.com/pt-br/sms/pricing/br)
- [Resend: preços](https://resend.com/pricing)
- [Supabase Auth com Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [Supabase Cron](https://supabase.com/docs/guides/cron)
- [Agendar Edge Functions no Supabase](https://supabase.com/docs/guides/functions/schedule-functions)

## Principais arquivos locais

- Autoatendimento/OTP: `src/components/PublicAddToWaitlistDialog.tsx`
- Remoção autenticada: `src/components/WaitlistPublicModal.tsx`
- Retorno OAuth: `src/pages/PublicView.tsx`
- OTP atual via Twilio: `supabase/functions/send-phone-otp/index.ts` e `supabase/functions/verify-phone-otp/index.ts`
- Rate limit atual por usuário/telefone/IP: `supabase/migrations/20261221000010_waitlist_otp_rate_limits.sql`
- Remoção por identidade Google: `supabase/migrations/20261221000011_remove_waitlist_local_tokens.sql`
- Expiração programada: `supabase/operations/setup_waitlist_cron.sql`
