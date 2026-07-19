import Link from "next/link";
import { exigirSessaoAdmin } from "@/lib/sessao-admin";
import { prisma } from "@/lib/prisma";
import { BotaoExcluirModelo } from "@/components/admin/BotaoExcluirModelo";

export default async function PaginaModelos() {
  await exigirSessaoAdmin();

  const modelos = await prisma.modelo.findMany({
    include: { planos: true },
    orderBy: { criadoEm: "desc" },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="eyebrow mb-2">Gerenciamento</p>
          <h1 className="font-display italic text-3xl">Modelos</h1>
        </div>
        <Link href="/admin/modelos/novo" className="btn-brass">
          + Adicionar modelo
        </Link>
      </div>

      {modelos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-ink-600 mb-4">Nenhuma modelo cadastrada ainda</p>
          <Link href="/admin/modelos/novo" className="text-brass-400 hover:underline">
            Adicionar primeira modelo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {modelos.map((modelo) => (
            <div key={modelo.id} className="card p-0 overflow-hidden">
              {modelo.chaveFotoCapa && (
                <div
                  className="aspect-video bg-gradient-to-br from-brass-500 to-brass-700"
                  style={{
                    backgroundImage: `url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 60%22><rect fill=%22%23B98D3E%22 width=%22100%22 height=%2260%22/></svg>')`,
                  }}
                />
              )}
              <div className="p-4">
                <h3 className="font-bold text-lg mb-1">{modelo.nome}</h3>
                {modelo.bio && <p className="text-xs text-ink-600 mb-3 line-clamp-2">{modelo.bio}</p>}
                {modelo.planos.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {modelo.planos.map((p) => (
                      <span key={p.planoId} className="text-xs bg-ink-900 text-brass-300 px-2 py-1 rounded">
                        Plano
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 text-xs">
                  <Link href={`/admin/modelos/${modelo.id}`} className="flex-1 text-center py-2 bg-ink-900 hover:bg-ink-800 rounded">
                    Editar
                  </Link>
                  <BotaoExcluirModelo id={modelo.id} nome={modelo.nome} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
