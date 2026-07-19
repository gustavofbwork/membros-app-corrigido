import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { criarCobrancaPix } from "@/lib/pushinpay";
import { precoEfetivoCentavos } from "@/lib/precos";

const esquema = z.object({ planoId: z.string() });

/**
 * Cria uma cobrança Pix para um plano. Funciona tanto para quem já tem
 * conta (fica logado normalmente) quanto para visitante anônimo — nesse
 * caso a compra fica vinculada a um `checkoutToken`, e só é associada a um
 * usuário de verdade depois que o pagamento é aprovado e a conta é criada
 * em /bem-vindo.
 */
export async function POST(request: NextRequest) {
  const sessao = await obterSessaoAtual();

  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  }

  const plano = await prisma.plano.findUnique({ where: { id: resultado.data.planoId } });
  if (!plano || !plano.ativo) {
    return NextResponse.json({ erro: "Plano indisponível" }, { status: 404 });
  }

  const valorCentavos = precoEfetivoCentavos(plano);
  const checkoutToken = sessao ? null : randomUUID();

  // Assinatura fica PENDENTE até o webhook confirmar o pagamento.
  const assinatura = await prisma.assinatura.create({
    data: {
      userId: sessao?.sub ?? null,
      checkoutToken,
      planoId: plano.id,
      status: "PENDENTE",
      vencimentoEm: new Date(Date.now() + plano.duracaoDias * 24 * 60 * 60 * 1000),
    },
  });

  const pagamento = await prisma.pagamento.create({
    data: {
      userId: sessao?.sub ?? null,
      assinaturaId: assinatura.id,
      metodo: "PIX",
      status: "PENDENTE",
      valorCentavos,
    },
  });

  const appUrl = process.env.APP_URL;
  if (!appUrl) {
    return NextResponse.json(
      { erro: "APP_URL não configurada — necessária para o webhook da PushinPay" },
      { status: 500 }
    );
  }

  try {
    const cobranca = await criarCobrancaPix({
      valorCentavos,
      webhookUrl: `${appUrl}/api/pagamentos/webhook`,
    });

    await prisma.pagamento.update({
      where: { id: pagamento.id },
      data: {
        idExterno: cobranca.id,
        qrCodePix: cobranca.qr_code,
        qrCodeBase64: cobranca.qr_code_base64,
      },
    });

    return NextResponse.json({
      pagamentoId: pagamento.id,
      checkoutToken, // null se o comprador já estava logado
      qrCode: cobranca.qr_code,
      qrCodeBase64: cobranca.qr_code_base64,
      valorCentavos,
    });
  } catch (erro) {
    console.error(erro);
    return NextResponse.json({ erro: "Não foi possível gerar a cobrança Pix" }, { status: 502 });
  }
}
