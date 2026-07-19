import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BotaoExcluirPlano } from "@/components/admin/BotaoExcluirPlano";

function formatarPreco(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function PaginaPlanos() {
  const planos = await prisma.plano.findMany({
    orderBy: { criadoEm: "desc" },
    include: { _count: { select: { assinaturas: true, conteudos: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="eyebrow mb-2">Gestão de planos</p>
          <h1 className="font-display italic text-3xl">Planos</h1>
        </div>
        <Link href="/admin/planos/novo" className="btn-brass">
          Novo plano
        </Link>
      </div>

      {planos.length === 0 ? (
        <p className="text-ink-600 text-sm">Nenhum plano cadastrado ainda.</p>
      ) : (
        <div className="card divide-y divide-ink-700">
          {planos.map((p) => (
            <div key={p.id} className="p-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display text-lg">{p.nome}</p>
                  {!p.ativo && (
                    <span className="text-[10px] uppercase tracking-widest2 text-ink-600 border border-ink-700 rounded-sm px-2 py-0.5">
                      Inativo
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink-600">
                  {formatarPreco(p.precoCentavos)} · {p.duracaoDias} dias ·{" "}
                  {p._count.assinaturas} assinantes · {p._count.conteudos} conteúdos vinculados
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link href={`/admin/planos/${p.id}`} className="text-sm text-brass-400 hover:underline">
                  Editar
                </Link>
                <BotaoExcluirPlano id={p.id} nome={p.nome} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
