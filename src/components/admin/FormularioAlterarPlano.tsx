"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Plano = { id: string; nome: string; duracaoDias: number };

export function FormularioAlterarPlano({ usuarioId }: { usuarioId: string }) {
  const router = useRouter();
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [aplicandoId, setAplicandoId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [mostrarDataCustom, setMostrarDataCustom] = useState(false);
  const [vencimentoEm, setVencimentoEm] = useState("");

  useEffect(() => {
    fetch("/api/admin/planos")
      .then((r) => r.json())
      .then((d) => setPlanos(d.planos ?? []));
  }, []);

  async function ativarPlano(planoId: string) {
    setErro(null);
    setAplicandoId(planoId);

    const resposta = await fetch(`/api/admin/usuarios/${usuarioId}/assinatura`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planoId,
        vencimentoEm: vencimentoEm ? new Date(vencimentoEm).toISOString() : undefined,
      }),
    });

    setAplicandoId(null);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setErro(dados.erro ?? "Não foi possível ativar o plano");
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-on-surface/50">
        Clique no plano pra ativar o acesso direto pra este usuário — sem precisar de pagamento.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {planos.map((p) => (
          <button
            key={p.id}
            onClick={() => ativarPlano(p.id)}
            disabled={aplicandoId !== null}
            className="btn-primary text-xs py-2.5 disabled:opacity-50"
          >
            {aplicandoId === p.id ? "Ativando…" : `Ativar ${p.nome}`}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setMostrarDataCustom((v) => !v)}
        className="text-xs text-primary hover:underline w-fit"
      >
        {mostrarDataCustom ? "Usar duração padrão do plano" : "Definir vencimento customizado"}
      </button>

      {mostrarDataCustom && (
        <div>
          <label className="text-xs text-on-surface/50 block mb-1">Vencimento</label>
          <input
            type="date"
            value={vencimentoEm}
            onChange={(e) => setVencimentoEm(e.target.value)}
            className="input-base text-sm"
          />
        </div>
      )}

      {erro && <p className="text-sm text-error">{erro}</p>}
    </div>
  );
}
