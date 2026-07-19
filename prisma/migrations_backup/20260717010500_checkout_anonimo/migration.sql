-- Assinatura: userId agora é opcional (compra pode ser feita sem conta) e
-- ganha um checkoutToken para vincular a assinatura ao usuário criado depois
-- do pagamento aprovado.
ALTER TABLE "Assinatura" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Assinatura" ADD COLUMN "checkoutToken" TEXT;
CREATE UNIQUE INDEX "Assinatura_checkoutToken_key" ON "Assinatura"("checkoutToken");

-- Pagamento: userId também passa a ser opcional pelo mesmo motivo.
ALTER TABLE "Pagamento" ALTER COLUMN "userId" DROP NOT NULL;

-- As foreign keys de userId precisam ser recriadas sem o ON DELETE CASCADE
-- obrigatório para permitir valor nulo (o Postgres já aceita FK nula
-- normalmente, mas recriamos para garantir a ação correta em updates).
ALTER TABLE "Assinatura" DROP CONSTRAINT IF EXISTS "Assinatura_userId_fkey";
ALTER TABLE "Assinatura" ADD CONSTRAINT "Assinatura_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Pagamento" DROP CONSTRAINT IF EXISTS "Pagamento_userId_fkey";
ALTER TABLE "Pagamento" ADD CONSTRAINT "Pagamento_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
