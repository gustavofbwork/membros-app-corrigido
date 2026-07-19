import { NextResponse } from "next/server";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sessao = await obterSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  }

  const usuario = await prisma.user.findUnique({
    where: { id: sessao.sub },
    select: {
      id: true,
      nome: true,
      email: true,
      criadoEm: true,
      assinaturas: {
        orderBy: { inicioEm: "desc" },
        take: 1,
        include: { plano: true },
      },
      pagamentos: {
        orderBy: { criadoEm: "desc" },
        take: 20,
      },
    },
  });

  if (!usuario) {
    return NextResponse.json({ erro: "Usuário não encontrado" }, { status: 404 });
  }

  return NextResponse.json({ usuario });
}
