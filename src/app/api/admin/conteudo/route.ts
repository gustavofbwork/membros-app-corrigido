import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

const esquemaConteudo = z.object({
  titulo: z.string().min(2),
  descricao: z.string().optional().nullable(),
  tipo: z.enum(["FOTO", "VIDEO"]),
  chaveArquivo: z.string().min(1),
  chaveCapa: z.string().optional().nullable(),
  categoriaId: z.string().optional().nullable(),
  planoIds: z.array(z.string()).optional(),
});

export async function GET() {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const conteudos = await prisma.conteudo.findMany({
    orderBy: { criadoEm: "desc" },
    include: { categoria: true, planos: { include: { plano: true } } },
  });
  return NextResponse.json({ conteudos });
}

export async function POST(request: NextRequest) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaConteudo.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { planoIds, ...dados } = resultado.data;

  const conteudo = await prisma.conteudo.create({
    data: {
      ...dados,
      planos: planoIds
        ? { create: planoIds.map((planoId) => ({ planoId })) }
        : undefined,
    },
  });

  return NextResponse.json({ conteudo }, { status: 201 });
}
