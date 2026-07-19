import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { gerarUrlLeitura } from "@/lib/storage";
import { MenuPerfil } from "@/components/MenuPerfil";
import { BarraNavegacaoMobile } from "@/components/BarraNavegacaoMobile";

const ESTILOS = [
  {
    borda: "border-primary/30",
    bordaHover: "hover:border-primary/50",
    badgeBg: "bg-primary/10",
    badgeBorda: "border-primary/20",
    icone: "text-primary",
    botao: "bg-primary/20 hover:bg-primary/30 active:bg-primary/40 border border-primary/40 text-primary",
  },
  {
    borda: "border-secondary/30",
    bordaHover: "hover:border-secondary/50",
    badgeBg: "bg-secondary/10",
    badgeBorda: "border-secondary/20",
    icone: "text-secondary",
    botao: "bg-secondary/20 hover:bg-secondary/30 active:bg-secondary/40 border border-secondary/40 text-secondary",
  },
  {
    borda: "border-tertiary/30",
    bordaHover: "hover:border-tertiary/50",
    badgeBg: "bg-tertiary/10",
    badgeBorda: "border-tertiary/20",
    icone: "text-tertiary",
    botao: "bg-tertiary/20 hover:bg-tertiary/30 active:bg-tertiary/40 border border-tertiary/40 text-tertiary",
  },
];

const ICONES = ["photo_camera", "videocam", "perm_media", "workspace_premium"];

export default async function PaginaPlanos() {
  const planosBrutos = await prisma.plano.findMany({
    where: { ativo: true },
    orderBy: { precoCentavos: "asc" },
  });

  const planos = await Promise.all(
    planosBrutos.map(async (p) => ({
      ...p,
      urlCapa: p.chaveCapa ? await gerarUrlLeitura(p.chaveCapa, 60 * 15) : null,
    }))
  );

  return (
    <div className="min-h-screen bg-surface pb-24">
      <div className="px-5 py-4 flex justify-between items-center border-b border-white/8 max-w-[380px] mx-auto">
        <MenuPerfil />
        <h1 className="m-0 text-[16px] font-medium tracking-[0.5px] text-on-surface">Planos</h1>
        <span className="material-symbols-outlined text-[24px] text-on-surface/60" aria-hidden="true">
          search
        </span>
      </div>

      <div className="px-4 py-6 max-w-[380px] mx-auto">
        <p className="m-0 mb-4 text-[13px] text-on-surface/50 uppercase tracking-[1px] font-semibold">
          Escolha seu plano
        </p>

        <div className="grid grid-cols-2 gap-3">
          {planos.map((plano, idx) => {
            const ultimo = idx === planos.length - 1;
            const estilo = ESTILOS[idx % ESTILOS.length];
            const icone = ICONES[idx % ICONES.length];

            if (ultimo) {
              return (
                <Link
                  key={plano.id}
                  href={`/checkout/${plano.id}`}
                  className="glass-card border-2 border-premium-amber/50 rounded-xl p-4 transition-all duration-300
                             hover:bg-premium-amber/5 hover:border-premium-amber/70 flex flex-col h-full relative
                             shadow-[0_0_15px_rgba(245,158,11,0.1)]"
                >
                  <div className="absolute -top-3 right-3 bg-gradient-to-br from-premium-amber to-amber-600 px-3 py-1 rounded-full text-[10px] font-bold text-surface-container-lowest tracking-[0.5px] uppercase shadow-lg">
                    Premium
                  </div>
                  <div className="mb-4 mt-2">
                    <div className="w-10 h-10 bg-premium-amber/15 border border-premium-amber/30 rounded-lg flex items-center justify-center mb-3 overflow-hidden">
                      {plano.urlCapa ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={plano.urlCapa} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-premium-amber" style={{ fontSize: 20 }} aria-hidden="true">
                          {icone}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="m-0 mb-1 text-[15px] font-semibold tracking-[0.3px] text-on-surface">{plano.nome}</h3>
                  <p className="m-0 mb-3 text-[12px] text-on-surface/60 leading-tight flex-grow">{plano.descricao}</p>
                  <div className="py-3 border-y border-premium-amber/20 my-3">
                    <p className="m-0 text-[20px] font-bold text-on-surface">
                      R$ {(plano.precoCentavos / 100).toFixed(0)}
                    </p>
                    <p className="m-0 mt-0.5 text-[12px] text-on-surface/50">/mês</p>
                  </div>
                  <span className="w-full text-center bg-gradient-to-r from-premium-amber to-amber-600 hover:from-amber-400 hover:to-amber-500 text-surface-container-lowest py-2.5 rounded-lg text-[13px] font-bold mt-auto transition-all shadow-md shadow-amber-500/20">
                    Assinar agora
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={plano.id}
                href={`/checkout/${plano.id}`}
                className={`glass-card border ${estilo.borda} rounded-xl p-4 transition-all duration-300 hover:bg-white/5 ${estilo.bordaHover} flex flex-col h-full`}
              >
                <div className="mb-4">
                  <div className={`w-10 h-10 ${estilo.badgeBg} border ${estilo.badgeBorda} rounded-lg flex items-center justify-center mb-3 overflow-hidden`}>
                    {plano.urlCapa ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={plano.urlCapa} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className={`material-symbols-outlined ${estilo.icone}`} style={{ fontSize: 20 }} aria-hidden="true">
                        {icone}
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="m-0 mb-1 text-[15px] font-semibold tracking-[0.3px] text-on-surface">{plano.nome}</h3>
                <p className="m-0 mb-3 text-[12px] text-on-surface/60 leading-tight flex-grow">{plano.descricao}</p>
                <div className="py-3 border-y border-white/10 my-3">
                  <p className="m-0 text-[20px] font-bold text-on-surface">
                    R$ {(plano.precoCentavos / 100).toFixed(0)}
                  </p>
                  <p className="m-0 mt-0.5 text-[12px] text-on-surface/50">/mês</p>
                </div>
                <span className={`w-full text-center py-2.5 rounded-lg text-[13px] font-semibold mt-auto transition-all ${estilo.botao}`}>
                  Assinar
                </span>
              </Link>
            );
          })}
        </div>

        <div className="text-center mt-6">
          <Link
            href="/previas"
            className="inline-flex items-center gap-1.5 text-on-surface/40 hover:text-on-surface/70 text-xs transition-colors"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }} aria-hidden="true">
              visibility
            </span>
            Prévias
          </Link>
        </div>
      </div>

      <BarraNavegacaoMobile />
    </div>
  );
}
