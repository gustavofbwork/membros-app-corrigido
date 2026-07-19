import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Webhook do PushinPay.
 *
 * A PushinPay não usa assinatura HMAC — a verificação de autenticidade é feita
 * por um header customizado que você configura no painel deles
 * (Configurações > Webhooks). Guarde o nome e o valor desse header em
 * PUSHINPAY_WEBHOOK_HEADER_NOME e PUSHINPAY_WEBHOOK_HEADER_VALOR e confirme na
 * documentação atual (https://doc.pushinpay.com.br) que esse é o mecanismo
 * vigente antes de ir para produção — isso pode mudar sem aviso.
 *
 * Payload conhecido (documentação pública em app.theneo.io/pushinpay):
 * { id, status: "created" | "paid" | "expired" | "canceled", value, qr_code, ... }
 *
 * A PushinPay reenvia o webhook até 3x em caso de falha — por isso o
 * processamento abaixo é idempotente (seguro para rodar mais de uma vez com o
 * mesmo payload).
 */
export async function POST(request: NextRequest) {
  const nomeHeader = process.env.PUSHINPAY_WEBHOOK_HEADER_NOME;
  const valorEsperado = process.env.PUSHINPAY_WEBHOOK_HEADER_VALOR;

  if (nomeHeader && valorEsperado) {
    const valorRecebido = request.headers.get(nomeHeader);
    if (valorRecebido !== valorEsperado) {
      return NextResponse.json({ erro: "Assinatura inválida" }, { status: 401 });
    }
  }

  const payload = await request.json();
  const idExterno: string | undefined = payload?.id;
  const status: string | undefined = payload?.status;

  if (!idExterno || !status) {
    return NextResponse.json({ erro: "Payload inválido" }, { status: 400 });
  }

  const pagamento = await prisma.pagamento.findUnique({ where: { idExterno } });
  if (!pagamento) {
    return NextResponse.json({ erro: "Pagamento não encontrado" }, { status: 404 });
  }

  // Idempotente: se já processamos esse pagamento, não faz nada de novo.
  if (pagamento.status === "APROVADO" || pagamento.status === "RECUSADO") {
    return NextResponse.json({ ok: true, jaProcessado: true });
  }

  if (status === "paid") {
    await prisma.$transaction(async (tx) => {
      await tx.pagamento.update({
        where: { id: pagamento.id },
        data: { status: "APROVADO", confirmadoEm: new Date() },
      });
      if (pagamento.assinaturaId) {
        await tx.assinatura.update({
          where: { id: pagamento.assinaturaId },
          data: { status: "ATIVA" },
        });
      }
    });
  } else if (status === "expired" || status === "canceled") {
    await prisma.$transaction(async (tx) => {
      await tx.pagamento.update({
        where: { id: pagamento.id },
        data: { status: "RECUSADO" },
      });
      if (pagamento.assinaturaId) {
        await tx.assinatura.update({
          where: { id: pagamento.assinaturaId },
          data: { status: "CANCELADA" },
        });
      }
    });
  }
  // status "created" → ainda aguardando pagamento, nada a fazer.

  return NextResponse.json({ ok: true });
}
