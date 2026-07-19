"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type Usuario = {
  id: string;
  nome: string;
  email: string;
  bloqueado: boolean;
  assinaturas: { status: string; vencimentoEm: string; plano: { nome: string } }[];
  _count: { pagamentos: number };
};

export default function PaginaUsuarios() {
  const [busca, setBusca] = useState("");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCarregando(true);
      fetch(`/api/admin/usuarios?busca=${encodeURIComponent(busca)}`)
        .then((r) => r.json())
        .then((d) => setUsuarios(d.usuarios ?? []))
        .finally(() => setCarregando(false));
    }, 250);
    return () => clearTimeout(timeout);
  }, [busca]);

  return (
    <div>
      <p className="eyebrow mb-2">Gestão de usuários</p>
      <h1 className="font-display italic text-3xl mb-6">Usuários</h1>

      <input
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Pesquisar por nome ou e-mail"
        className="input-base max-w-sm mb-6"
      />

      {carregando ? (
        <p className="text-ink-600 text-sm">Carregando…</p>
      ) : usuarios.length === 0 ? (
        <p className="text-ink-600 text-sm">Nenhum usuário encontrado.</p>
      ) : (
        <div className="card divide-y divide-ink-700">
          {usuarios.map((u) => {
            const assinatura = u.assinaturas[0];
            return (
              <Link
                key={u.id}
                href={`/admin/usuarios/${u.id}`}
                className="p-4 flex items-center justify-between hover:bg-ink-900 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display">{u.nome}</p>
                    {u.bloqueado && (
                      <span className="text-[10px] uppercase tracking-widest2 text-red-400 border border-red-900 rounded-sm px-2 py-0.5">
                        Bloqueado
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink-600">{u.email}</p>
                </div>
                <div className="text-right text-sm">
                  {assinatura ? (
                    <>
                      <p className="text-brass-400">{assinatura.plano.nome}</p>
                      <p className="text-ink-600 text-xs">
                        vence em{" "}
                        {format(new Date(assinatura.vencimentoEm), "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    </>
                  ) : (
                    <p className="text-ink-600 text-xs">sem assinatura</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
