"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PlanoResumo = {
  id: string;
  nome: string;
  precoCentavos: number;
  chaveCapa: string | null;
  icone: string;
  cor: "primary" | "secondary" | "tertiary" | "premium-amber";
};

const CORES = {
  primary: { texto: "text-primary", badgeBg: "bg-primary/10", badgeBorda: "border-primary/20" },
  secondary: { texto: "text-secondary", badgeBg: "bg-secondary/10", badgeBorda: "border-secondary/20" },
  tertiary: { texto: "text-tertiary", badgeBg: "bg-tertiary/10", badgeBorda: "border-tertiary/20" },
  "premium-amber": {
    texto: "text-premium-amber",
    badgeBg: "bg-premium-amber/10",
    badgeBorda: "border-premium-amber/20",
  },
} as const;

function CartaoPlano({ plano }: { plano: PlanoResumo }) {
  const router = useRouter();
  const [nome, setNome] = useState(plano.nome);
  const [precoTexto, setPrecoTexto] = useState((plano.precoCentavos / 100).toFixed(2));
  const [chaveCapa, setChaveCapa] = useState(plano.chaveCapa);
  const [enviandoCapa, setEnviandoCapa] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const c = CORES[plano.cor];

  async function trocarCapa(arquivo: File) {
    setEnviandoCapa(true);
    setMensagem(null);
    try {
      const resposta = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pasta: "capas",
          nomeOriginal: arquivo.name,
          tipoConteudo: arquivo.type || "image/jpeg",
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao preparar upload");

      await fetch(dados.url, { method: "PUT", headers: { "Content-Type": arquivo.type }, body: arquivo });
      setChaveCapa(dados.chave);
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível enviar a capa");
    } finally {
      setEnviandoCapa(false);
    }
  }

  async function salvar() {
    setSalvando(true);
    setMensagem(null);

    const precoCentavos = Math.round(parseFloat(precoTexto.replace(",", ".")) * 100);
    if (isNaN(precoCentavos) || precoCentavos < 0) {
      setMensagem("Preço inválido");
      setSalvando(false);
      return;
    }

    const resposta = await fetch(`/api/admin/planos/${plano.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, precoCentavos, chaveCapa }),
    });

    setSalvando(false);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setMensagem(dados.erro ?? "Não foi possível salvar");
      return;
    }

    setMensagem("Salvo!");
    router.refresh();
    setTimeout(() => setMensagem(null), 2000);
  }

  return (
    <div className="glass-card p-6 flex flex-col items-center text-center gap-3">
      <label className="cursor-pointer group relative">
        <div className={`w-16 h-16 rounded-full ${c.badgeBg} border ${c.badgeBorda} flex items-center justify-center overflow-hidden`}>
          {chaveCapa ? (
            <span className={`material-symbols-outlined ${c.texto}`} style={{ fontSize: 20 }} aria-hidden="true">
              check
            </span>
          ) : (
            <span className={`material-symbols-outlined ${c.texto}`} style={{ fontSize: 28 }} aria-hidden="true">
              {plano.icone}
            </span>
          )}
        </div>
        <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <span className="material-symbols-outlined text-white" style={{ fontSize: 18 }} aria-hidden="true">
            {enviandoCapa ? "hourglass_empty" : "photo_camera"}
          </span>
        </div>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            if (arquivo) trocarCapa(arquivo);
          }}
        />
      </label>
      {chaveCapa && <p className="text-[10px] text-on-surface/40 -mt-2 break-all px-2">{chaveCapa}</p>}

      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className="input-base text-center text-sm py-2"
      />
      <div className="flex items-center gap-1 w-full">
        <span className="text-on-surface/50 text-sm">R$</span>
        <input
          value={precoTexto}
          onChange={(e) => setPrecoTexto(e.target.value)}
          className="input-base text-center text-sm py-2"
        />
      </div>

      {mensagem && <p className="text-xs text-tertiary">{mensagem}</p>}

      <button
        onClick={salvar}
        disabled={salvando || enviandoCapa}
        className="btn-primary text-xs px-4 py-2 w-full disabled:opacity-50"
      >
        {salvando ? "Salvando…" : "Salvar"}
      </button>
    </div>
  );
}

export function DashboardEditorPlanos({ planos }: { planos: PlanoResumo[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {planos.map((plano) => (
        <CartaoPlano key={plano.id} plano={plano} />
      ))}
    </div>
  );
}
