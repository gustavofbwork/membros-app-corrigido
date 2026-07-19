import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";

const esquemaModelo = z.object({
  nome: z.string().min(2),
  bio: z.string().optional().nullable(),
  chaveFotoCapa: z.string().optional().nullable(),
  planoIds: z.array(z.string()).optional(),
});

export async function GET() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const modelos = await prisma.modelo.findMany({
    include: { planos: true },
    orderBy: { criadoEm: "desc" },
  });

  return NextResponse.json({ modelos });
}

export async function POST(request: NextRequest) {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const corpo = await request.json();
  const resultado = esquemaModelo.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  }

  const { planoIds, ...dadosModelo } = resultado.data;

  const modelo = await prisma.modelo.create({
    data: {
      ...dadosModelo,
      planos: planoIds
        ? {
            create: planoIds.map((planoId) => ({ planoId })),
          }
        : undefined,
    },
    include: { planos: true },
  });

  return NextResponse.json(modelo, { status: 201 });
}
