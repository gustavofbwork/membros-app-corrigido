import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

const esquema = z.object({
  planoId: z.string(),
  vencimentoEm: z.string().datetime().optional(),
  status: z.enum(["ATIVA", "PENDENTE", "CANCELADA", "EXPIRADA"]).optional(),
});

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const plano = await prisma.plano.findUnique({ where: { id: resultado.data.planoId } });
  if (!plano) return NextResponse.json({ erro: "Plano não encontrado" }, { status: 404 });

  const vencimentoEm = resultado.data.vencimentoEm
    ? new Date(resultado.data.vencimentoEm)
    : new Date(Date.now() + plano.duracaoDias * 24 * 60 * 60 * 1000);

  const [, novaAssinatura] = await prisma.$transaction([
    prisma.assinatura.updateMany({
      where: { userId: params.id, status: "ATIVA" },
      data: { status: "CANCELADA" },
    }),
    prisma.assinatura.create({
      data: {
        userId: params.id,
        planoId: plano.id,
        status: resultado.data.status ?? "ATIVA",
        vencimentoEm,
      },
    }),
  ]);

  return NextResponse.json({ assinatura: novaAssinatura }, { status: 201 });
}
