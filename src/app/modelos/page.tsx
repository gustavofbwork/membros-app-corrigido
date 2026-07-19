import { redirect } from "next/navigation";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";
import { gerarUrlLeitura } from "@/lib/storage";
import { MenuPerfil } from "@/components/MenuPerfil";
import { BarraNavegacaoMobile } from "@/components/BarraNavegacaoMobile";

export default async function PaginaModelos() {
  const sessao = await obterSessaoAtual();
  if (!sessao) redirect("/planos");

  const assinaturaAtiva = await prisma.assinatura.findFirst({
    where: { userId: sessao.sub, status: "ATIVA", vencimentoEm: { gt: new Date() } },
  });
  if (!assinaturaAtiva) redirect("/planos");

  const modelos = await prisma.modelo.findMany({
    include: { planos: true },
    orderBy: { criadoEm: "desc" },
  });

  const modelosComCapa = await Promise.all(
    modelos.map(async (m) => ({
      ...m,
      urlCapa: m.chaveFotoCapa ? await gerarUrlLeitura(m.chaveFotoCapa, 60 * 15) : null,
      liberado: m.planos.some((p) => p.planoId === assinaturaAtiva.planoId),
    }))
  );

  return (
    <div className="min-h-screen bg-surface pb-24">
      <div className="px-5 py-4 flex justify-between items-center border-b border-white/8 max-w-[380px] mx-auto">
        <MenuPerfil />
        <h1 className="m-0 text-[16px] font-medium tracking-[0.5px] text-on-surface">Modelos</h1>
        <span className="material-symbols-outlined text-[24px] text-on-surface/60" aria-hidden="true">
          search
        </span>
      </div>

      <div className="px-4 py-6 max-w-[380px] mx-auto">
        {modelosComCapa.length === 0 ? (
          <p className="text-on-surface/50 text-sm text-center py-12">Nenhuma modelo publicada ainda.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {modelosComCapa.map((modelo) => (
              <div key={modelo.id} className="glass-card border border-white/8 rounded-xl overflow-hidden">
                <div className="aspect-[3/4] bg-charcoal relative">
                  {modelo.urlCapa ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={modelo.urlCapa}
                      alt=""
                      className={`w-full h-full object-cover ${!modelo.liberado ? "blur-md opacity-60" : ""}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-on-surface/30" style={{ fontSize: 32 }} aria-hidden="true">
                        portrait
                      </span>
                    </div>
                  )}
                  {!modelo.liberado && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 22 }} aria-hidden="true">
                        lock
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="m-0 text-[13px] font-semibold text-on-surface truncate">{modelo.nome}</h3>
                  {modelo.bio && (
                    <p className="m-0 mt-1 text-[11px] text-on-surface/50 line-clamp-2">{modelo.bio}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BarraNavegacaoMobile />
    </div>
  );
}
