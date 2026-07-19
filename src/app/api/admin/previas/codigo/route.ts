import { NextResponse } from "next/server";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { codigoDoMinuto, segundosAteProximoCodigo } from "@/lib/previa";

export async function GET() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  return NextResponse.json({
    codigo: codigoDoMinuto(0),
    segundosRestantes: segundosAteProximoCodigo(),
  });
}
