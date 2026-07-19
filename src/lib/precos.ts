type PlanoComDesconto = {
  precoCentavos: number;
  descontoPercentual: number | null;
  descontoFixoCentavos: number | null;
  promocaoInicio: Date | null;
  promocaoFim: Date | null;
};

export function precoEfetivoCentavos(plano: PlanoComDesconto, agora: Date = new Date()): number {
  const promoAtiva =
    (!plano.promocaoInicio || agora >= plano.promocaoInicio) &&
    (!plano.promocaoFim || agora <= plano.promocaoFim);

  if (!promoAtiva) return plano.precoCentavos;

  let preco = plano.precoCentavos;
  if (plano.descontoPercentual) {
    preco = preco - Math.round((preco * plano.descontoPercentual) / 100);
  }
  if (plano.descontoFixoCentavos) {
    preco = preco - plano.descontoFixoCentavos;
  }
  return Math.max(preco, 50); // 50 centavos é o mínimo aceito pela PushinPay
}
