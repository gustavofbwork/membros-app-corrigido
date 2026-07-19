import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const usuario = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      assinaturas: { orderBy: { inicioEm: "desc" }, include: { plano: true } },
      pagamentos: { orderBy: { criadoEm: "desc" } },
    },
  });
  if (!usuario) return NextResponse.json({ erro: "Usuário não encontrado" }, { status: 404 });
  return NextResponse.json({ usuario });
}

const esquemaAtualizacao = z.object({
  bloqueado: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaAtualizacao.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  }

  const usuario = await prisma.user.update({
    where: { id: params.id },
    data: resultado.data,
  });

  return NextResponse.json({ usuario });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const sessao = await exigirAdmin();
  if (!sessao) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  if (sessao.sub === params.id) {
    return NextResponse.json({ erro: "Você não pode excluir sua própria conta" }, { status: 400 });
  }

  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
