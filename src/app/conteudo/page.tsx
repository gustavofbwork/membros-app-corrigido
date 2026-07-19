import Link from "next/link";
import { redirect } from "next/navigation";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";
import { gerarUrlLeitura } from "@/lib/storage";
import { MenuPerfil } from "@/components/MenuPerfil";
import { BarraNavegacaoMobile } from "@/components/BarraNavegacaoMobile";

export default async function PaginaConteudo() {
  const sessao = await obterSessaoAtual();

  // O middleware já bloqueia quem não está logado, mas mantemos a checagem
  // aqui como segunda camada de segurança (defense in depth).
  if (!sessao) {
    redirect("/planos");
  }

  const assinaturaAtiva = await prisma.assinatura.findFirst({
    where: { userId: sessao.sub, status: "ATIVA", vencimentoEm: { gt: new Date() } },
  });

  // Sem assinatura ativa: manda direto pra página de planos, não pro login.
  if (!assinaturaAtiva) {
    redirect("/planos");
  }

  const conteudos = await prisma.conteudo.findMany({
    orderBy: { criadoEm: "desc" },
    include: { categoria: true, planos: true },
  });

  const conteudosComUrl = await Promise.all(
    conteudos.map(async (c) => {
      const liberado = !!assinaturaAtiva && c.planos.some((p) => p.planoId === assinaturaAtiva.planoId);
      const urlCapa = c.chaveCapa ? await gerarUrlLeitura(c.chaveCapa, 60 * 15) : null;
      const urlArquivo = liberado ? await gerarUrlLeitura(c.chaveArquivo, 60 * 30) : null;

      return { ...c, liberado, urlCapa, urlArquivo };
    })
  );

  return (
    <div className="min-h-screen bg-surface pb-24">
      <header className="border-b border-white/8 backdrop-blur-glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <Link href="/" className="headline-md text-primary">Plataforma</Link>
          <MenuPerfil />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="mb-12">
          <h1 className="headline-lg text-on-surface mb-2">Conteúdo Exclusivo</h1>
          <p className="text-on-surface/60">
            {assinaturaAtiva ? `Você tem acesso premium até ${new Date(assinaturaAtiva.vencimentoEm).toLocaleDateString("pt-BR")}` : "Assine um plano para acessar"}
          </p>
        </div>

        {conteudosComUrl.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <p className="text-on-surface/60 mb-4">Nenhum conteúdo disponível no momento</p>
            <Link href="/planos" className="btn-primary inline-block">Ver planos</Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {conteudosComUrl.map((conteudo) => (
              <div key={conteudo.id} className="glass-card overflow-hidden group">
                <div className="relative aspect-video bg-charcoal overflow-hidden">
                  {conteudo.urlCapa && (
                    <img
                      src={conteudo.urlCapa}
                      alt={conteudo.titulo}
                      className={`w-full h-full object-cover transition-opacity ${
                        !conteudo.liberado ? "blur-sm opacity-50" : ""
                      }`}
                    />
                  )}
                  {!conteudo.liberado && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <Link href="/planos" className="btn-primary">
                        Upgrade
                      </Link>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="title-sm text-on-surface line-clamp-2">{conteudo.titulo}</h3>
                    {conteudo.categoria && (
                      <p className="text-on-surface/50 text-xs mt-1">{conteudo.categoria.nome}</p>
                    )}
                  </div>

                  {conteudo.liberado && conteudo.urlArquivo ? (
                    <a
                      href={conteudo.urlArquivo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full text-center"
                    >
                      {conteudo.tipo === "VIDEO" ? "Assistir" : "Ver"}
                    </a>
                  ) : (
                    <button className="w-full py-2 rounded-button border border-white/12 text-on-surface/50 text-sm cursor-not-allowed">
                      Bloqueado
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <BarraNavegacaoMobile />
    </div>
  );
}
