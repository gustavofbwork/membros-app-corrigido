# Área de Membros — Cliente + Painel Admin (Planos e Conteúdo)

Este pacote entrega a **área do cliente** completa e o **painel administrativo**
para gestão de planos e conteúdo — separado por URL (`/admin`) e por papel de
usuário (`ADMIN`), com seu próprio login.

## Fluxo de compra: paga primeiro, cria conta depois

O visitante **não precisa de conta pra comprar**. A ordem é:

1. `/` e `/planos` são públicos — qualquer visitante navega e vê os planos
   sem nenhuma barreira de login.
2. Clicar em "Assinar agora" vai direto pra `/checkout/[planoId]`, que gera
   a cobrança Pix sem exigir sessão. A compra fica registrada com um
   `checkoutToken` (não vinculada a nenhum usuário ainda).
3. Assim que o pagamento é aprovado (via webhook da PushinPay), o checkout
   redireciona pra `/bem-vindo?pagamento=...&token=...`, que confirma a
   compra e pede nome/e-mail/senha pra criar a conta.
4. Ao criar a conta, o backend vincula a assinatura e o pagamento anônimos
   a esse novo usuário (numa transação) e já faz login automático —
   redireciona direto pra `/conteudo`.
5. Quem já tem conta continua entrando normalmente por `/entrar`.

**Proteção de conteúdo:** `/conteudo`, `/videos`, `/galeria` e `/downloads`
exigem login (via middleware) e assinatura ativa (checado na página);
em qualquer um dos dois casos faltando, o visitante é redirecionado pra
`/planos` — nunca pra tela de login, pra manter o foco em comprar.

**Menu de perfil:** ícone no canto superior direito (`MenuPerfil.tsx`).
Deslogado mostra Entrar/Criar Conta; logado mostra Minha Conta, Minha
Assinatura, Configurações e Sair.

## O que já funciona

- **Cadastro** (`/registro`) — continua existindo pra quem quer criar conta
  sem comprar nada primeiro, ou depois de aprovado, em `/bem-vindo`.
- **Login/logout** com sessão em JWT (cookie `httpOnly`, 7 dias).
- **Middleware** protegendo `/painel` e `/conteudo` — redireciona para `/entrar` se não autenticado.
- **Dashboard** (`/painel`): dados do perfil, assinatura atual e histórico de pagamentos.
- **Conteúdo** (`/conteudo`): lista todo o conteúdo, mas só entrega a URL real do
  arquivo e a capa nítida para quem tem uma assinatura ativa que libera aquele
  conteúdo — o resto aparece borrado com um selo de "exclusivo do plano".
- **Webhook do PushinPay** (`/api/pagamentos/webhook`): estrutura pronta para
  confirmar pagamento e ativar a assinatura automaticamente — **precisa da
  validação de assinatura/token antes de ir para produção** (ver comentário no arquivo).
- **Schema do banco** (`prisma/schema.prisma`) já cobre usuários, planos,
  categorias, conteúdo, assinaturas e pagamentos — pensado para suportar
  também o painel admin sem precisar migrar tudo de novo.

## Painel administrativo (`/admin`)

- **Login separado** em `/admin/entrar` — mesma tabela de usuários, mas só quem
  tem `role = ADMIN` consegue entrar; o middleware bloqueia qualquer outra role.
- **Não existe cadastro público de admin.** O primeiro administrador é criado
  pelo script de seed (veja abaixo). Depois, se quiser, dá pra promover outros
  usuários alterando a `role` deles direto no banco ou pelo Prisma Studio.
- **Gestão de planos** (`/admin/planos`): criar, editar, excluir, ativar/desativar,
  preço, duração, desconto em % ou em R$, janela de promoção (início/fim).
- **Gestão de conteúdo** (`/admin/conteudo`): criar, editar, excluir, definir
  tipo (foto/vídeo), categoria (com criação inline) e quais planos liberam
  aquele conteúdo — é isso que alimenta o gate que já existe em `/conteudo`
  na área do cliente.
- **Gestão de usuários** (`/admin/usuarios`): lista com busca por nome/e-mail,
  visualização do plano contratado e vencimento, alteração manual de plano
  (cria uma nova assinatura e cancela a anterior), bloquear/liberar acesso
  (usuário bloqueado não consegue logar na área do cliente), exclusão de
  usuário (em cascata com assinaturas e pagamentos) e histórico completo de
  pagamentos por usuário.
- **Visão geral / dashboard** (`/admin`): faturamento de hoje, da semana e do
  mês (soma de pagamentos `APROVADO`), total de usuários, assinantes ativos,
  novas vendas hoje, pagamentos pendentes, cancelamentos no mês, e um gráfico
  de faturamento dos últimos 14 dias.
- **Upload de mídia real** (`/admin/conteudo`): o navegador envia o arquivo
  direto para o Cloudflare R2 (ou S3) via URL assinada, sem passar pelo seu
  servidor — importante para vídeos grandes. O banco guarda só a *chave* do
  arquivo no bucket, nunca uma URL pública. Na área do cliente, o arquivo é
  entregue através de uma URL assinada temporária (expira em 30 minutos),
  gerada apenas se o plano do usuário libera aquele conteúdo — assim não dá
  pra vazar o link por compartilhamento. Configuração do bucket: veja `DEPLOY.md`.

## Pagamentos (PushinPay — Pix)

- **Fluxo**: `/planos` (lista com preço já considerando desconto/promoção ativa)
  → `/checkout/[planoId]` (gera a cobrança Pix na hora, mostra QR code + código
  copia-e-cola, faz polling do status a cada 4s) → webhook confirma → assinatura
  vira `ATIVA` automaticamente → cliente é redirecionado para `/painel`.
- **Criação da cobrança**: `POST /api/pagamentos/criar` cria uma `Assinatura`
  `PENDENTE` e um `Pagamento` `PENDENTE`, chama `POST /pix/cashIn` da PushinPay
  e salva o `id` externo, o código Pix e o QR code em base64.
- **Webhook** (`/api/pagamentos/webhook`): a PushinPay não usa assinatura HMAC —
  a autenticidade é validada por um **header customizado** que você configura
  no painel deles (Configurações > Webhooks) e replica nas variáveis
  `PUSHINPAY_WEBHOOK_HEADER_NOME` / `PUSHINPAY_WEBHOOK_HEADER_VALOR`. O
  processamento é idempotente (a PushinPay reenvia até 3x em caso de falha).
- **Importante**: confirme na documentação atual da PushinPay
  (https://doc.pushinpay.com.br) se esse continua sendo o mecanismo de
  validação antes de ir para produção — não é um padrão de mercado (tipo
  HMAC), é específico deles e pode mudar.
- **Cartão**: a integração aqui cobre só Pix, que é o que a documentação
  pública deles detalha claramente. Se for usar cartão também, vale confirmar
  com o suporte da PushinPay o endpoint específico antes de implementar.

## Como rodar localmente

```bash
npm install
cp .env.example .env      # preencha DATABASE_URL, JWT_SECRET, APP_URL, PUSHINPAY_API_KEY
npx prisma migrate dev --name inicial

# cria o primeiro administrador
ADMIN_EMAIL=admin@exemplo.com ADMIN_SENHA=senhaforte123 npm run prisma:seed

npm run dev
```

Depois disso, acesse `/admin/entrar` com o e-mail/senha do seed.

Para testar o checkout localmente, a PushinPay precisa conseguir alcançar sua
`APP_URL` para entregar o webhook — em desenvolvimento local, use algo como
`ngrok` ou `cloudflared tunnel` para expor `localhost` com uma URL pública
temporária.

## Antes de ir para produção com conteúdo adulto

- **PushinPay**: confirme na documentação atual deles o formato exato do payload
  do webhook e como verificar a assinatura/token — o stub aqui tem um `TODO`
  explícito nesse ponto e não deve ser exposto sem essa validação.
- **Verificação de idade**: a checkbox de confirmação no cadastro é o mínimo.
  Dependendo da legislação do(s) país(es) onde a plataforma vai operar, pode ser
  necessário um processo de verificação de identidade mais robusto (documento,
  KYC de terceiros).
- **Entrega de mídia**: hoje a rota de conteúdo devolve a URL do arquivo direto
  do banco quando o plano libera. Em produção, o ideal é servir mídia por URLs
  assinadas e temporárias (S3/R2 presigned URLs) em vez de links permanentes,
  para evitar vazamento por compartilhamento de link.
- **Moderação de upload**: como o painel admin vai permitir upload de mídia,
  vale ter um passo de revisão/moderação antes da publicação.

## Próximos passos sugeridos (não incluídos nesta entrega)

Combinado com o cliente: recuperação de senha por e-mail, cartão de crédito e
renovação automática ficam pra depois, de propósito — o foco agora é ter o
essencial rodando com Pix manual. Fica registrado aqui pra quando fizer sentido:

1. **Renovação automática**: hoje cada assinatura vence e fica parada; falta
   um job (cron) que, perto do vencimento, gere uma nova cobrança Pix
   automaticamente para quem tem `renovacaoAuto = true`.
2. **Vincular compra anônima a conta existente**: se alguém compra sem estar
   logado usando um e-mail que já tem conta, `/bem-vindo` recusa criar uma
   conta duplicada e pede pra pessoa entrar normalmente — mas hoje isso não
   vincula a assinatura nova à conta antiga sozinho. Nesse caso raro, o
   admin pode atribuir o plano manualmente em `/admin/usuarios/[id]`.
2. **Cartão de crédito**: a integração atual cobre só Pix.
3. **E-mail transacional** (Resend, SES) para recuperação de senha e
   confirmação de pagamento.
4. Se preferir seguir a stack sugerida no briefing à risca (NestJS separado do
   Next.js), as rotas de API atuais em `src/app/api` podem ser portadas para
   controllers do NestJS sem mudar o modelo de dados.

**Para colocar no ar e configurar backup do banco, veja `DEPLOY.md`.**

## Estrutura

```
src/
  app/
    (auth)/registro, entrar, recuperar-senha
    painel/            → dashboard do assinante
    conteudo/          → conteúdo com gate por plano
    api/auth/          → registro, login, logout, sessão atual
    api/conteudo/      → lista de conteúdo com liberação por plano
    api/pagamentos/webhook/ → confirmação do PushinPay
  components/          → Navbar, cartão de conteúdo, emblema
  lib/                 → prisma client, JWT, sessão
  middleware.ts         → protege rotas privadas
prisma/schema.prisma    → modelo de dados completo (usuários, planos, conteúdo, pagamentos)
```
