import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

export async function POST() {
  const sessao = await obterSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  await prisma.acessoEvento.create({ data: { userId: sessao.sub } });

  return NextResponse.json({ ok: true });
}
