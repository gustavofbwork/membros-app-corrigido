import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

const esquema = z.object({ disponivelPreview: z.boolean() });

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  }

  const conteudo = await prisma.conteudo.update({
    where: { id: params.id },
    data: { disponivelPreview: resultado.data.disponivelPreview },
  });

  return NextResponse.json({ conteudo });
}
