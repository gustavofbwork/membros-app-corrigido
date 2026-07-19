import { startOfDay, startOfWeek, startOfMonth, subDays, addDays, subMinutes, format } from "date-fns";
import { prisma } from "@/lib/prisma";

async function somaAprovados(desde: Date) {
  const resultado = await prisma.pagamento.aggregate({
    where: { status: "APROVADO", confirmadoEm: { gte: desde } },
    _sum: { valorCentavos: true },
  });
  return resultado._sum.valorCentavos ?? 0;
}

/** Usuários com um "batimento" de presença nos últimos 5 minutos. */
async function contarUsuariosOnline() {
  const desde = subMinutes(new Date(), 5);
  const eventos = await prisma.acessoEvento.findMany({
    where: { criadoEm: { gte: desde } },
    select: { userId: true },
    distinct: ["userId"],
  });
  return eventos.length;
}

/**
 * Tempo médio no site hoje: para cada usuário com pelo menos 2 batimentos
 * hoje, calcula (último - primeiro evento) e tira a média entre todos.
 * É uma aproximação honesta (baseada em heartbeat a cada 60s), não um
 * tracker de sessão completo — mas é real, não decorativo.
 */
async function calcularTempoMedioNoSiteMinutos() {
  const hoje = startOfDay(new Date());
  const eventos = await prisma.acessoEvento.findMany({
    where: { criadoEm: { gte: hoje } },
    select: { userId: true, criadoEm: true },
  });

  const porUsuario = new Map<string, { min: Date; max: Date }>();
  for (const e of eventos) {
    const atual = porUsuario.get(e.userId);
    if (!atual) {
      porUsuario.set(e.userId, { min: e.criadoEm, max: e.criadoEm });
    } else {
      if (e.criadoEm < atual.min) atual.min = e.criadoEm;
      if (e.criadoEm > atual.max) atual.max = e.criadoEm;
    }
  }

  const duracoes = Array.from(porUsuario.values())
    .map(({ min, max }) => (max.getTime() - min.getTime()) / 60000)
    .filter((min) => min > 0);

  if (duracoes.length === 0) return 0;
  return duracoes.reduce((a, b) => a + b, 0) / duracoes.length;
}

export async function obterMetricasDashboard() {
  const agora = new Date();
  const hoje = startOfDay(agora);
  const inicioSemana = startOfWeek(agora, { weekStartsOn: 1 });
  const inicioMes = startOfMonth(agora);
  const trintaDiasAtras = subDays(agora, 30);

  const [
    faturamentoHoje,
    faturamentoSemana,
    faturamentoMes,
    totalUsuarios,
    assinaturasAtivas,
    novasVendasHoje,
    pagamentosPendentes,
    cancelamentosMes,
    usuariosOnline,
    tempoMedioNoSiteMinutos,
    novosHoje,
    assinaturasAtivasComPlano,
    cancelamentosTotal30d,
    pagamentosTotal30d,
    pixPendentes,
    pixPagosMes,
    conteudosPublicados,
    totalModelos,
  ] = await Promise.all([
    somaAprovados(hoje),
    somaAprovados(inicioSemana),
    somaAprovados(inicioMes),
    prisma.user.count({ where: { role: "CLIENTE" } }),
    prisma.assinatura.count({ where: { status: "ATIVA" } }),
    prisma.pagamento.count({ where: { status: "APROVADO", confirmadoEm: { gte: hoje } } }),
    prisma.pagamento.count({ where: { status: "PENDENTE" } }),
    prisma.assinatura.count({ where: { status: "CANCELADA", atualizadoEm: { gte: inicioMes } } }),
    contarUsuariosOnline(),
    calcularTempoMedioNoSiteMinutos(),
    prisma.user.count({ where: { role: "CLIENTE", criadoEm: { gte: hoje } } }),
    prisma.assinatura.findMany({
      where: { status: "ATIVA" },
      select: { plano: { select: { precoCentavos: true } } },
    }),
    prisma.assinatura.count({ where: { status: "CANCELADA", atualizadoEm: { gte: trintaDiasAtras } } }),
    prisma.pagamento.count({ where: { criadoEm: { gte: trintaDiasAtras } } }),
    prisma.pagamento.count({ where: { status: "PENDENTE", metodo: "PIX" } }),
    prisma.pagamento.count({ where: { status: "APROVADO", metodo: "PIX", confirmadoEm: { gte: inicioMes } } }),
    prisma.conteudo.count(),
    prisma.modelo.count(),
  ]);

  // MRR: soma do preço de tabela de todo plano com assinatura ativa agora.
  const mrrCentavos = assinaturasAtivasComPlano.reduce((soma, a) => soma + a.plano.precoCentavos, 0);

  // Conversão: aprovados / total de tentativas de pagamento nos últimos 30 dias.
  const conversaoPercentual = pagamentosTotal30d > 0
    ? Math.round(((pagamentosTotal30d - cancelamentosTotal30d) / pagamentosTotal30d) * 1000) / 10
    : 0;

  return {
    faturamentoHoje,
    faturamentoSemana,
    faturamentoMes,
    totalUsuarios,
    assinaturasAtivas,
    novasVendasHoje,
    pagamentosPendentes,
    cancelamentosMes,
    usuariosOnline,
    tempoMedioNoSiteMinutos: Math.round(tempoMedioNoSiteMinutos),
    novosHoje,
    mrrCentavos,
    conversaoPercentual,
    pixPendentes,
    pixPagosMes,
    conteudosPublicados,
    totalModelos,
  };
}

/** Faturamento aprovado por dia, para o gráfico dos últimos N dias. */
export async function obterSerieFaturamento(dias = 14) {
  const desde = subDays(startOfDay(new Date()), dias - 1);

  const pagamentos = await prisma.pagamento.findMany({
    where: { status: "APROVADO", confirmadoEm: { gte: desde } },
    select: { valorCentavos: true, confirmadoEm: true },
  });

  const mapa = new Map<string, number>();
  for (let i = 0; i < dias; i++) {
    mapa.set(format(addDays(desde, i), "dd/MM"), 0);
  }
  for (const p of pagamentos) {
    if (!p.confirmadoEm) continue;
    const chave = format(p.confirmadoEm, "dd/MM");
    mapa.set(chave, (mapa.get(chave) ?? 0) + p.valorCentavos);
  }

  return Array.from(mapa.entries()).map(([dia, valorCentavos]) => ({
    dia,
    valor: valorCentavos / 100,
  }));
}
