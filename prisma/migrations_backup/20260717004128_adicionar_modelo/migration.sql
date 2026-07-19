-- CreateTable "Modelo"
CREATE TABLE "Modelo" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "bio" TEXT,
    "chaveFotoCapa" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Modelo_pkey" PRIMARY KEY ("id")
);

-- CreateTable "ModeloPlano"
CREATE TABLE "ModeloPlano" (
    "modeloId" TEXT NOT NULL,
    "planoId" TEXT NOT NULL,

    CONSTRAINT "ModeloPlano_pkey" PRIMARY KEY ("modeloId","planoId")
);

-- AddForeignKey
ALTER TABLE "ModeloPlano" ADD CONSTRAINT "ModeloPlano_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "Modelo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeloPlano" ADD CONSTRAINT "ModeloPlano_planoId_fkey" FOREIGN KEY ("planoId") REFERENCES "Plano"("id") ON DELETE CASCADE ON UPDATE CASCADE;
