const BASE_URL = "https://api.pushinpay.com.br/api";

export type CobrancaPixResposta = {
  id: string;
  qr_code: string;
  qr_code_base64: string;
  status: "created" | "paid" | "expired" | "canceled" | string;
  value: number;
};

/**
 * Cria uma cobrança Pix na PushinPay.
 * Documentação: https://app.theneo.io/pushinpay/pix/criar-pix
 * Valor mínimo aceito pela PushinPay: 50 centavos.
 */
export async function criarCobrancaPix(params: {
  valorCentavos: number;
  webhookUrl?: string;
}): Promise<CobrancaPixResposta> {
  const apiKey = process.env.PUSHINPAY_API_KEY;
  if (!apiKey) {
    throw new Error("PUSHINPAY_API_KEY não configurada");
  }

  const resposta = await fetch(`${BASE_URL}/pix/cashIn`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      value: params.valorCentavos,
      ...(params.webhookUrl && { webhook_url: params.webhookUrl }),
    }),
  });

  if (!resposta.ok) {
    const corpo = await resposta.text();
    throw new Error(`PushinPay: falha ao criar cobrança (HTTP ${resposta.status}): ${corpo}`);
  }

  return resposta.json();
}
