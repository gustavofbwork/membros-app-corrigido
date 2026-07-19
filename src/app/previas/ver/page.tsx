import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_PREVIA, verificarTokenPrevia } from "@/lib/previa";
import { prisma } from "@/lib/prisma";
import { gerarUrlLeitura } from "@/lib/storage";
import { ContagemRegressivaPrevia } from "@/components/ContagemRegressivaPrevia";

export default async function PaginaVerPrevia() {
  const token = cookies().get(COOKIE_PREVIA)?.value;
  const payload = token ? await verificarTokenPrevia(token) : null;

  if (!payload) {
    redirect("/previas?expirado=1");
  }

  const expiraEmMs = payload.exp * 1000;

  const conteudos = await prisma.conteudo.findMany({
    where: { disponivelPreview: true },
    orderBy: { criadoEm: "desc" },
  });

  const comUrl = await Promise.all(
    conteudos.map(async (c) => ({
      ...c,
      urlCapa: c.chaveCapa ? await gerarUrlLeitura(c.chaveCapa, 120) : null,
      urlArquivo: await gerarUrlLeitura(c.chaveArquivo, 120),
    }))
  );

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <ContagemRegressivaPrevia expiraEmMs={expiraEmMs} />

      <div className="max-w-[380px] mx-auto">
        <p className="label-caps text-primary mb-1">Acesso temporário</p>
        <h1 className="headline-lg text-on-surface mb-1">Prévia</h1>
        <p className="text-on-surface/50 text-sm mb-8">Este acesso encerra automaticamente em instantes.</p>

        {comUrl.length === 0 ? (
          <p className="text-on-surface/50 text-sm text-center py-12">Nenhuma prévia disponível no momento.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {comUrl.map((c) => (
              <div key={c.id} className="glass-card border border-white/8 rounded-xl overflow-hidden">
                <div className="aspect-[3/4] bg-charcoal">
                  {c.urlCapa && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.urlCapa} alt={c.titulo} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-[13px] font-semibold text-on-surface truncate">{c.titulo}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
