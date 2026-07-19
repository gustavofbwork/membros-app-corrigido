"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PlanoExistente = {
  id: string;
  nome: string;
  descricao: string | null;
  precoCentavos: number;
  duracaoDias: number;
  descontoPercentual: number | null;
  descontoFixoCentavos: number | null;
  promocaoInicio: string | null;
  promocaoFim: string | null;
  ativo: boolean;
};

export function FormularioPlano({ plano }: { plano?: PlanoExistente }) {
  const router = useRouter();
  const [nome, setNome] = useState(plano?.nome ?? "");
  const [descricao, setDescricao] = useState(plano?.descricao ?? "");
  const [preco, setPreco] = useState(plano ? (plano.precoCentavos / 100).toString() : "");
  const [duracaoDias, setDuracaoDias] = useState(plano?.duracaoDias?.toString() ?? "30");
  const [descontoPercentual, setDescontoPercentual] = useState(
    plano?.descontoPercentual?.toString() ?? ""
  );
  const [descontoFixo, setDescontoFixo] = useState(
    plano ? (plano.descontoFixoCentavos ? (plano.descontoFixoCentavos / 100).toString() : "") : ""
  );
  const [promocaoInicio, setPromocaoInicio] = useState(plano?.promocaoInicio?.slice(0, 10) ?? "");
  const [promocaoFim, setPromocaoFim] = useState(plano?.promocaoFim?.slice(0, 10) ?? "");
  const [ativo, setAtivo] = useState(plano?.ativo ?? true);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const corpo = {
      nome,
      descricao: descricao || null,
      precoCentavos: Math.round(parseFloat(preco || "0") * 100),
      duracaoDias: parseInt(duracaoDias || "0", 10),
      descontoPercentual: descontoPercentual ? parseFloat(descontoPercentual) : null,
      descontoFixoCentavos: descontoFixo ? Math.round(parseFloat(descontoFixo) * 100) : null,
      promocaoInicio: promocaoInicio ? new Date(promocaoInicio).toISOString() : null,
      promocaoFim: promocaoFim ? new Date(promocaoFim).toISOString() : null,
      ativo,
    };

    const resposta = await fetch(plano ? `/api/admin/planos/${plano.id}` : "/api/admin/planos", {
      method: plano ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });

    setCarregando(false);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setErro(dados.erro ?? "Não foi possível salvar o plano");
      return;
    }

    router.push("/admin/planos");
    router.refresh();
  }

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-5 max-w-lg">
      <div>
        <label className="text-xs text-ink-600 block mb-1">Nome do plano</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="input-base"
          required
        />
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Descrição</label>
        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          className="input-base"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-ink-600 block mb-1">Preço (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            className="input-base"
            required
          />
        </div>
        <div>
          <label className="text-xs text-ink-600 block mb-1">Duração (dias)</label>
          <input
            type="number"
            min="1"
            value={duracaoDias}
            onChange={(e) => setDuracaoDias(e.target.value)}
            className="input-base"
            required
          />
          <p className="text-[11px] text-ink-600 mt-1">30 = mensal · 365 = anual</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-ink-600 block mb-1">Desconto (%)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={descontoPercentual}
            onChange={(e) => setDescontoPercentual(e.target.value)}
            className="input-base"
            placeholder="opcional"
          />
        </div>
        <div>
          <label className="text-xs text-ink-600 block mb-1">Desconto fixo (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={descontoFixo}
            onChange={(e) => setDescontoFixo(e.target.value)}
            className="input-base"
            placeholder="opcional"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-ink-600 block mb-1">Promoção — início</label>
          <input
            type="date"
            value={promocaoInicio}
            onChange={(e) => setPromocaoInicio(e.target.value)}
            className="input-base"
          />
        </div>
        <div>
          <label className="text-xs text-ink-600 block mb-1">Promoção — término</label>
          <input
            type="date"
            value={promocaoFim}
            onChange={(e) => setPromocaoFim(e.target.value)}
            className="input-base"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-600">
        <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />
        Plano ativo (visível para novos assinantes)
      </label>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <button type="submit" className="btn-brass w-fit" disabled={carregando}>
        {carregando ? "Salvando…" : plano ? "Salvar alterações" : "Criar plano"}
      </button>
    </form>
  );
}
