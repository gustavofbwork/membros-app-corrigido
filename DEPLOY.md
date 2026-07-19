# Guia de Deploy — colocando no ar de verdade

Este guia parte do princípio de que você **não** vai mexer em servidor manualmente.
A ideia é usar serviços gerenciados que já cuidam de backup, escala e segurança
por você. No final, você vai ter 3 contas de serviço (banco, storage, hospedagem)
mais a PushinPay que você já tem.

---

## 1. Banco de dados (PostgreSQL com backup automático)

Não hospede o banco você mesmo — use um serviço gerenciado, que já faz backup
automático sem você precisar configurar nada.

**Recomendação: [Neon](https://neon.tech) ou [Railway](https://railway.app).**
Os dois têm plano gratuito/barato, dão a `DATABASE_URL` pronta pra copiar, e
fazem backup automático (Neon guarda o histórico de pontos de restauração por
alguns dias mesmo no plano gratuito; no Railway, backups automáticos entram no
plano pago).

Passo a passo (Neon):
1. Crie a conta em neon.tech e um novo projeto.
2. Copie a "Connection string" que eles geram — isso vai virar sua `DATABASE_URL`.
3. Guarde essa string com cuidado, com senha e tudo — ela dá acesso total ao banco.

Isso resolve o ponto de **backup do banco**: em vez de você ter que lembrar de
fazer backup, o provedor já faz isso sozinho. Se um dia quiser um backup extra
por conta própria, existe o comando `pg_dump $DATABASE_URL > backup.sql` — mas
pra operação do dia a dia, o backup automático do provedor já é suficiente.

---

## 2. Storage de mídia (Cloudflare R2)

Pra guardar os vídeos/fotos do curso. R2 é recomendado em vez de S3 porque
**não cobra taxa de saída (egress)** — em vídeo isso faz muita diferença na
conta no fim do mês.

Passo a passo:
1. Crie uma conta em [cloudflare.com](https://cloudflare.com) (gratuita).
2. No painel, vá em **R2** e crie um bucket (ex: `membros-app-midia`). Deixe
   como **privado** — o acesso é sempre via URL assinada temporária, nunca
   público direto.
3. Em **R2 > Manage API Tokens**, crie um token com permissão de leitura e
   escrita nesse bucket. Isso te dá `Access Key ID` e `Secret Access Key`.
4. O `STORAGE_ENDPOINT` é `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` — o
   `ACCOUNT_ID` aparece no canto do painel da Cloudflare.

Preencha no `.env` de produção:
```
STORAGE_ENDPOINT="https://<ACCOUNT_ID>.r2.cloudflarestorage.com"
STORAGE_REGION="auto"
STORAGE_BUCKET="membros-app-midia"
STORAGE_ACCESS_KEY_ID="..."
STORAGE_SECRET_ACCESS_KEY="..."
```

Com isso, o upload de vídeo no painel admin (`/admin/conteudo`) já funciona de
verdade — o navegador manda o arquivo direto pro R2, sem passar pelo seu
servidor, e o cliente só recebe o vídeo através de um link temporário gerado
na hora.

---

## 3. Hospedagem da aplicação (Vercel)

1. Suba o código deste projeto pra um repositório no GitHub (crie um repo
   privado e faça `git push`).
2. Em [vercel.com](https://vercel.com), clique em "New Project" e importe esse
   repositório.
3. Antes de clicar em "Deploy", vá em **Environment Variables** e cole cada
   uma destas (uma por linha, nome e valor):

| Variável | O que é | De onde vem |
|---|---|---|
| `DATABASE_URL` | conexão com o banco | Neon/Railway (passo 1) |
| `JWT_SECRET` | chave que assina o login | gere uma string aleatória longa, ex: `openssl rand -base64 32` |
| `APP_URL` | endereço público do site | o domínio que a Vercel vai te dar (ex: `https://seu-app.vercel.app`), ou seu domínio próprio |
| `PUSHINPAY_API_KEY` | chave da API PushinPay | painel da PushinPay, em produção (não sandbox) |
| `PUSHINPAY_WEBHOOK_HEADER_NOME` / `_VALOR` | validação do webhook | você define esse header no painel da PushinPay (Configurações > Webhooks) e repete aqui |
| `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` | acesso ao R2 | passo 2 |

4. Clique em Deploy. A Vercel builda e publica automaticamente.
5. Depois do primeiro deploy, rode as migrações do banco **uma vez**, apontando
   pro banco de produção:
   ```bash
   DATABASE_URL="sua-connection-string-de-producao" npx prisma migrate deploy
   ```
   (rode isso do seu computador mesmo, com a `DATABASE_URL` de produção)
6. Crie o admin em produção, do mesmo jeito:
   ```bash
   DATABASE_URL="sua-connection-string-de-producao" \
   ADMIN_EMAIL=admin@seudominio.com ADMIN_SENHA=senha-forte \
   npm run prisma:seed
   ```
7. No painel da PushinPay, configure a webhook URL de produção:
   `https://seu-dominio.com/api/pagamentos/webhook`, com o header customizado
   que você definiu no passo 3.

---

## Checklist final antes de anunciar o site

- [ ] `/admin/entrar` funciona com o e-mail/senha do seed
- [ ] Criou pelo menos um plano em `/admin/planos`
- [ ] Subiu pelo menos um conteúdo real em `/admin/conteudo` (o upload precisa
      funcionar — se der erro, confira as variáveis `STORAGE_*`)
- [ ] Fez um pagamento de teste em `/planos` → `/checkout/...` com valor baixo,
      pra confirmar que o webhook está liberando o acesso de verdade
- [ ] Domínio próprio apontado (opcional, mas recomendado — configura em
      Vercel > Domains)
