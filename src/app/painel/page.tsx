import Link from "next/link";
import { redirect } from "next/navigation";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";
import { MenuPerfil } from "@/components/MenuPerfil";
import { BarraNavegacaoMobile } from "@/components/BarraNavegacaoMobile";

export default async function PaginaPainel() {
  const sessao = await obterSessaoAtual();
  if (!sessao) redirect("/entrar");

  const usuario = await prisma.user.findUnique({
    where: { id: sessao.sub },
    include: {
      assinaturas: {
        where: { status: "ATIVA" },
        orderBy: { vencimentoEm: "desc" },
        take: 1,
        include: { plano: true },
      },
      pagamentos: {
        where: { status: "APROVADO" },
        orderBy: { confirmadoEm: "desc" },
        take: 10,
      },
    },
  });

  if (!usuario) redirect("/entrar");

  const assinaturaAtiva = usuario.assinaturas[0];

  return (
    <div className="min-h-screen bg-surface pb-24">
      <header className="border-b border-white/8 backdrop-blur-glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <Link href="/" className="headline-md text-primary">Plataforma</Link>
          <div className="flex gap-4 items-center">
            <Link href="/conteudo" className="btn-primary">Explorar</Link>
            <MenuPerfil />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-16 space-y-12">
        <div>
          <h1 className="headline-lg text-on-surface mb-8">Minha Conta</h1>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="glass-card p-8 space-y-6">
            <div>
              <p className="label-caps text-on-surface/60 mb-3">Perfil</p>
              <div className="space-y-3">
                <div>
                  <p className="text-on-surface/60 text-sm">Nome</p>
                  <p className="title-sm text-on-surface">{usuario.nome}</p>
                </div>
                <div>
                  <p className="text-on-surface/60 text-sm">E-mail</p>
                  <p className="title-sm text-on-surface">{usuario.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 space-y-6">
            <div>
              <p className="label-caps text-on-surface/60 mb-3">Assinatura Ativa</p>
              {assinaturaAtiva ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-on-surface/60 text-sm">Plano</p>
                    <p className="headline-md text-primary">{assinaturaAtiva.plano.nome}</p>
                  </div>
                  <div>
                    <p className="text-on-surface/60 text-sm">Vencimento</p>
                    <p className="title-sm text-tertiary">
                      {new Date(assinaturaAtiva.vencimentoEm).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-on-surface/60 text-sm">Você não tem assinatura ativa</p>
                  <Link href="/planos" className="btn-primary block text-center">
                    Ver planos
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {usuario.pagamentos.length > 0 && (
          <div className="glass-card p-8">
            <p className="label-caps text-on-surface/60 mb-6">Histórico de Pagamentos</p>
            <div className="space-y-3">
              {usuario.pagamentos.map((pag) => (
                <div key={pag.id} className="flex justify-between items-center p-4 bg-charcoal/50 rounded-card border border-white/8">
                  <div>
                    <p className="text-on-surface font-medium">
                      R$ {(pag.valorCentavos / 100).toFixed(2)}
                    </p>
                    <p className="text-on-surface/50 text-sm">
                      {pag.confirmadoEm?.toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-tertiary/20 text-tertiary text-xs font-medium">
                    Aprovado
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <BarraNavegacaoMobile />
    </div>
  );
}
