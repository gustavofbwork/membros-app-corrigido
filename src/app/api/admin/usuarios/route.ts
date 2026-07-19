import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

export async function GET(request: NextRequest) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const busca = request.nextUrl.searchParams.get("busca")?.trim();

  const usuarios = await prisma.user.findMany({
    where: {
      role: "CLIENTE",
      ...(busca && {
        OR: [
          { nome: { contains: busca, mode: "insensitive" } },
          { email: { contains: busca, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { criadoEm: "desc" },
    include: {
      assinaturas: { orderBy: { inicioEm: "desc" }, take: 1, include: { plano: true } },
      _count: { select: { pagamentos: true } },
    },
    take: 100,
  });

  return NextResponse.json({ usuarios });
}
