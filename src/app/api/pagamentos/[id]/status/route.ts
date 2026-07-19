import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";

/**
 * Consulta o status de um pagamento pra polling no checkout.
 * - Se o pagamento pertence a um usuário logado, só o dono pode ver.
 * - Se o pagamento é de uma compra anônima (userId nulo), o id do pagamento
 *   (um cuid não-adivinhável) já funciona como segredo suficiente — é a
 *   mesma lógica de link de confirmação de pedido usada em checkouts sem
 *   conta.
 */
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const pagamento = await prisma.pagamento.findUnique({ where: { id: params.id } });
  if (!pagamento) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }

  if (pagamento.userId) {
    const sessao = await obterSessaoAtual();
    if (!sessao || pagamento.userId !== sessao.sub) {
      return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
    }
  }

  return NextResponse.json({ status: pagamento.status });
}
