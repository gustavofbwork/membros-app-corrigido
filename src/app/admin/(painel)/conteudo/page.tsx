import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BotaoExcluirConteudo } from "@/components/admin/BotaoExcluirConteudo";

export default async function PaginaConteudoAdmin() {
  const conteudos = await prisma.conteudo.findMany({
    orderBy: { criadoEm: "desc" },
    include: { categoria: true, planos: { include: { plano: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="eyebrow mb-2">Gestão de conteúdo</p>
          <h1 className="font-display italic text-3xl">Conteúdo</h1>
        </div>
        <Link href="/admin/conteudo/novo" className="btn-brass">
          Novo conteúdo
        </Link>
      </div>

      {conteudos.length === 0 ? (
        <p className="text-ink-600 text-sm">Nenhum conteúdo publicado ainda.</p>
      ) : (
        <div className="card divide-y divide-ink-700">
          {conteudos.map((c) => (
            <div key={c.id} className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display text-lg truncate">{c.titulo}</p>
                <p className="text-sm text-ink-600 truncate">
                  {c.tipo === "FOTO" ? "Foto" : "Vídeo"}
                  {c.categoria ? ` · ${c.categoria.nome}` : ""} ·{" "}
                  {c.planos.length === 0
                    ? "sem plano vinculado"
                    : c.planos.map((p) => p.plano.nome).join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <Link href={`/admin/conteudo/${c.id}`} className="text-sm text-brass-400 hover:underline">
                  Editar
                </Link>
                <BotaoExcluirConteudo id={c.id} titulo={c.titulo} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
