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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const modelo = await prisma.modelo.findUnique({
    where: { id: params.id },
    include: { planos: true },
  });

  if (!modelo) {
    return NextResponse.json({ erro: "Modelo não encontrado" }, { status: 404 });
  }

  return NextResponse.json({ modelo });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

  await prisma.modeloPlano.deleteMany({
    where: { modeloId: params.id },
  });

  const modelo = await prisma.modelo.update({
    where: { id: params.id },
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

  return NextResponse.json({ modelo });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  await prisma.modelo.delete({
    where: { id: params.id },
  });

  return NextResponse.json({ deletado: true });
}
