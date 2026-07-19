import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

async function exigirAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") return null;
  return sessao;
}

export async function GET() {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  const categorias = await prisma.categoria.findMany({ orderBy: { nome: "asc" } });
  return NextResponse.json({ categorias });
}

const esquemaCategoria = z.object({ nome: z.string().min(2) });

export async function POST(request: NextRequest) {
  if (!(await exigirAdmin())) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });

  const corpo = await request.json();
  const resultado = esquemaCategoria.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Nome inválido" }, { status: 400 });
  }

  const categoria = await prisma.categoria.create({ data: { nome: resultado.data.nome } });
  return NextResponse.json({ categoria }, { status: 201 });
}
