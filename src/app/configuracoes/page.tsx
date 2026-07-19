import { redirect } from "next/navigation";
import Link from "next/link";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { Navbar } from "@/components/Navbar";

export default async function PaginaConfiguracoes() {
  const sessao = await obterSessaoAtual();
  if (!sessao) redirect("/entrar");

  return (
    <div className="min-h-screen bg-surface">
      <Navbar nome={sessao.nome} />
      <main className="max-w-lg mx-auto px-6 py-16">
        <h1 className="headline-lg text-on-surface mb-8">Configurações</h1>

        <div className="glass-card p-8 space-y-4">
          <p className="text-on-surface/60 text-sm">
            Em breve: alterar e-mail, trocar senha e preferências de notificação.
            Por enquanto, gerencie sua conta e assinatura em{" "}
            <Link href="/painel" className="text-primary hover:underline">
              Minha Conta
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
