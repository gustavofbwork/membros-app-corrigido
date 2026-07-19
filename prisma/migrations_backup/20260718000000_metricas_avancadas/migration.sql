-- Capa do plano, usada nos cards da página inicial e no editor do dashboard
ALTER TABLE "Plano" ADD COLUMN "chaveCapa" TEXT;

-- Tabela de "batimentos" de presença (heartbeat), usada pra calcular
-- usuários online agora e tempo médio no site
CREATE TABLE "AcessoEvento" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AcessoEvento_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AcessoEvento_userId_criadoEm_idx" ON "AcessoEvento"("userId", "criadoEm");
CREATE INDEX "AcessoEvento_criadoEm_idx" ON "AcessoEvento"("criadoEm");

ALTER TABLE "AcessoEvento" ADD CONSTRAINT "AcessoEvento_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
