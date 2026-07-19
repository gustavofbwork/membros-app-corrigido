import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

const esquemaPlano = z.object({
  nome: z.string().min(2),
  descricao: z.string().optional().nullable(),
  precoCentavos: z.number().int().nonnegative(),
  duracaoDias: z.number().int().positive(),
  descontoPercentual: z.number().min(0).max(100).optional().nullable(),
  descontoFixoCentavos: z.number().int().nonnegative().optional().nullable(),
  promocaoInicio: z.string().datetime().optional().nullable(),
  promocaoFim: z.string().datetime().optional().nullable(),
  ativo: z.boolean().optional(),
  chaveCapa: z.string().optional().nullable(),
  conteudoIds: z.array(z.string()).optional(),
});

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const plano = await prisma.plano.findUnique({
    where: { id: params.id },
    include: { conteudos: true },
  });
  if (!plano) return NextResponse.json({ erro: "Plano não encontrado" }, { status: 404 });
  return NextResponse.json({ plano });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaPlano.partial().safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { conteudoIds, promocaoInicio, promocaoFim, ...resto } = resultado.data;

  const plano = await prisma.plano.update({
    where: { id: params.id },
    data: {
      ...resto,
      ...(promocaoInicio !== undefined && {
        promocaoInicio: promocaoInicio ? new Date(promocaoInicio) : null,
      }),
      ...(promocaoFim !== undefined && {
        promocaoFim: promocaoFim ? new Date(promocaoFim) : null,
      }),
      ...(conteudoIds && {
        conteudos: {
          deleteMany: {},
          create: conteudoIds.map((conteudoId) => ({ conteudoId })),
        },
      }),
    },
  });

  return NextResponse.json({ plano });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  await prisma.plano.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
