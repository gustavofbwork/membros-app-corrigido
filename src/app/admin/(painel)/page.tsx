import { obterMetricasDashboard, obterSerieFaturamento } from "@/lib/faturamento";
import { GraficoFaturamento } from "@/components/admin/GraficoFaturamento";
import { DashboardEditorPlanos } from "@/components/admin/DashboardEditorPlanos";
import { UploadEmMassa } from "@/components/admin/UploadEmMassa";
import { prisma } from "@/lib/prisma";

function formatarPreco(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const CORES = {
  tertiary: { texto: "text-tertiary", badgeBg: "bg-tertiary/10", badgeBorder: "border-tertiary/20" },
  "premium-amber": {
    texto: "text-premium-amber",
    badgeBg: "bg-premium-amber/10",
    badgeBorder: "border-premium-amber/20",
  },
  primary: { texto: "text-primary", badgeBg: "bg-primary/10", badgeBorder: "border-primary/20" },
  secondary: { texto: "text-secondary", badgeBg: "bg-secondary/10", badgeBorder: "border-secondary/20" },
} as const;

function CartaoMetrica({
  icone,
  cor,
  rotulo,
  valor,
}: {
  icone: string;
  cor: keyof typeof CORES;
  rotulo: string;
  valor: string;
}) {
  const c = CORES[cor];
  return (
    <div className="glass-card metric-glow relative overflow-hidden p-5 group">
      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
        <span className={`material-symbols-outlined ${c.texto}`} style={{ fontSize: 44 }} aria-hidden="true">
          {icone}
        </span>
      </div>
      <div className="relative z-10 flex flex-col gap-1">
        <div className={`w-9 h-9 rounded-button ${c.badgeBg} border ${c.badgeBorder} flex items-center justify-center mb-2`}>
          <span className={`material-symbols-outlined ${c.texto}`} style={{ fontSize: 18 }} aria-hidden="true">
            {icone}
          </span>
        </div>
        <span className="text-body-sm text-on-surface/50">{rotulo}</span>
        <span className="text-title-sm font-bold text-on-surface" style={{ fontSize: 20 }}>{valor}</span>
      </div>
    </div>
  );
}

export default async function PaginaVisaoGeral() {
  const [metricas, serie, planos] = await Promise.all([
    obterMetricasDashboard(),
    obterSerieFaturamento(14),
    prisma.plano.findMany({ orderBy: { precoCentavos: "asc" }, take: 4 }),
  ]);

  const ICONES_PLANO = ["photo_camera", "videocam", "perm_media", "workspace_premium"];
  const CORES_PLANO = ["primary", "secondary", "tertiary", "premium-amber"] as const;

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="headline-lg text-on-surface mb-1">Overview</h2>
          <p className="text-on-surface/50 text-sm">Desempenho da plataforma</p>
        </div>
      </div>

      {/* Faturamento e crescimento */}
      <div>
        <p className="eyebrow mb-3">Faturamento</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <CartaoMetrica icone="today" cor="tertiary" rotulo="Receita hoje" valor={formatarPreco(metricas.faturamentoHoje)} />
          <CartaoMetrica icone="calendar_view_week" cor="primary" rotulo="Receita semana" valor={formatarPreco(metricas.faturamentoSemana)} />
          <CartaoMetrica icone="calendar_month" cor="secondary" rotulo="Receita mês" valor={formatarPreco(metricas.faturamentoMes)} />
          <CartaoMetrica icone="autorenew" cor="premium-amber" rotulo="MRR" valor={formatarPreco(metricas.mrrCentavos)} />
        </div>
      </div>

      {/* Usuários e engajamento */}
      <div>
        <p className="eyebrow mb-3">Usuários</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <CartaoMetrica icone="wifi" cor="tertiary" rotulo="Usuários online" valor={String(metricas.usuariosOnline)} />
          <CartaoMetrica icone="person_add" cor="primary" rotulo="Novos hoje" valor={String(metricas.novosHoje)} />
          <CartaoMetrica icone="timer" cor="secondary" rotulo="Tempo médio no site" valor={`${metricas.tempoMedioNoSiteMinutos} min`} />
          <CartaoMetrica icone="trending_down" cor="premium-amber" rotulo="Cancelamentos (mês)" valor={String(metricas.cancelamentosMes)} />
        </div>
      </div>

      {/* Vendas e pagamentos */}
      <div>
        <p className="eyebrow mb-3">Vendas &amp; Pix</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <CartaoMetrica icone="percent" cor="tertiary" rotulo="Conversão (30d)" valor={`${metricas.conversaoPercentual}%`} />
          <CartaoMetrica icone="hourglass_top" cor="secondary" rotulo="Pix pendentes" valor={String(metricas.pixPendentes)} />
          <CartaoMetrica icone="task_alt" cor="primary" rotulo="Pix pagos (mês)" valor={String(metricas.pixPagosMes)} />
          <CartaoMetrica icone="group" cor="premium-amber" rotulo="Assinantes ativos" valor={String(metricas.assinaturasAtivas)} />
        </div>
      </div>

      {/* Catálogo */}
      <div>
        <p className="eyebrow mb-3">Catálogo</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <CartaoMetrica icone="perm_media" cor="primary" rotulo="Conteúdos publicados" valor={String(metricas.conteudosPublicados)} />
          <CartaoMetrica icone="portrait" cor="secondary" rotulo="Modelos" valor={String(metricas.totalModelos)} />
        </div>
      </div>

      <div className="glass-card metric-glow p-8">
        <h2 className="headline-md mb-2 text-on-surface">Faturamento</h2>
        <p className="text-on-surface/50 text-sm mb-8">Últimos 14 dias</p>
        <GraficoFaturamento dados={serie} />
      </div>

      <div className="glass-card metric-glow p-8">
        <h2 className="headline-md mb-2 text-on-surface">Página inicial — editar planos</h2>
        <p className="text-on-surface/50 text-sm mb-8">
          Clique no ícone circular pra trocar a capa. Cada card salva de forma independente.
        </p>
        <DashboardEditorPlanos
          planos={planos.map((p, idx) => ({
            id: p.id,
            nome: p.nome,
            precoCentavos: p.precoCentavos,
            chaveCapa: p.chaveCapa,
            icone: ICONES_PLANO[idx % ICONES_PLANO.length],
            cor: CORES_PLANO[idx % CORES_PLANO.length],
          }))}
        />
      </div>

      <div className="glass-card metric-glow p-8">
        <h2 className="headline-md mb-2 text-on-surface">Upload em massa</h2>
        <p className="text-on-surface/50 text-sm mb-8">
          Envie vários arquivos de uma vez e vincule todos aos planos selecionados.
        </p>
        <UploadEmMassa />
      </div>
    </div>
  );
}
