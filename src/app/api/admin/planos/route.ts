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
});

export async function GET() {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const planos = await prisma.plano.findMany({
    orderBy: { criadoEm: "desc" },
    include: { _count: { select: { assinaturas: true, conteudos: true } } },
  });
  return NextResponse.json({ planos });
}

export async function POST(request: NextRequest) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaPlano.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const dados = resultado.data;
  const plano = await prisma.plano.create({
    data: {
      nome: dados.nome,
      descricao: dados.descricao ?? null,
      precoCentavos: dados.precoCentavos,
      duracaoDias: dados.duracaoDias,
      descontoPercentual: dados.descontoPercentual ?? null,
      descontoFixoCentavos: dados.descontoFixoCentavos ?? null,
      promocaoInicio: dados.promocaoInicio ? new Date(dados.promocaoInicio) : null,
      promocaoFim: dados.promocaoFim ? new Date(dados.promocaoFim) : null,
      ativo: dados.ativo ?? true,
    },
  });

  return NextResponse.json({ plano }, { status: 201 });
}
