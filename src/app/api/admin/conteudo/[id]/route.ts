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

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const conteudo = await prisma.conteudo.findUnique({
    where: { id: params.id },
    include: { categoria: true, planos: true },
  });
  if (!conteudo) return NextResponse.json({ erro: "Conteúdo não encontrado" }, { status: 404 });
  return NextResponse.json({ conteudo });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaConteudo.partial().safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { planoIds, ...dados } = resultado.data;

  const conteudo = await prisma.conteudo.update({
    where: { id: params.id },
    data: {
      ...dados,
      ...(planoIds && {
        planos: {
          deleteMany: {},
          create: planoIds.map((planoId) => ({ planoId })),
        },
      }),
    },
  });

  return NextResponse.json({ conteudo });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  await prisma.conteudo.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
