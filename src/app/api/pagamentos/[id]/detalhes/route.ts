import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ erro: "Token ausente" }, { status: 400 });
  }

  const pagamento = await prisma.pagamento.findUnique({
    where: { id: params.id },
    include: { assinatura: { include: { plano: true } } },
  });

  if (
    !pagamento ||
    !pagamento.assinatura ||
    pagamento.assinatura.checkoutToken !== token ||
    pagamento.userId // já foi vinculado a uma conta
  ) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }

  if (pagamento.status !== "APROVADO") {
    return NextResponse.json({ erro: "Pagamento ainda não confirmado" }, { status: 409 });
  }

  return NextResponse.json({
    plano: pagamento.assinatura.plano.nome,
    valorCentavos: pagamento.valorCentavos,
  });
}
