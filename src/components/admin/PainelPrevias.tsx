"use client";

import { useEffect, useState } from "react";

type ConteudoResumo = {
  id: string;
  titulo: string;
  tipo: "FOTO" | "VIDEO";
  disponivelPreview: boolean;
};

export function PainelPrevias({ conteudosIniciais }: { conteudosIniciais: ConteudoResumo[] }) {
  const [codigo, setCodigo] = useState<string | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState<number | null>(null);
  const [conteudos, setConteudos] = useState(conteudosIniciais);

  useEffect(() => {
    async function buscarCodigo() {
      const r = await fetch("/api/admin/previas/codigo");
      if (r.ok) {
        const d = await r.json();
        setCodigo(d.codigo);
        setSegundosRestantes(d.segundosRestantes);
      }
    }
    buscarCodigo();
    const intervalo = setInterval(buscarCodigo, 3000); // atualiza a cada 3s, o suficiente pra pegar a virada do minuto
    return () => clearInterval(intervalo);
  }, []);

  async function alternarPreview(id: string, valorAtual: boolean) {
    setConteudos((atual) =>
      atual.map((c) => (c.id === id ? { ...c, disponivelPreview: !valorAtual } : c))
    );
    await fetch(`/api/admin/previas/conteudo/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disponivelPreview: !valorAtual }),
    });
  }

  return (
    <div className="space-y-8">
      <div className="glass-card metric-glow p-8 text-center">
        <p className="label-caps text-on-surface/50 mb-3">Código válido agora</p>
        <p className="text-5xl font-mono font-bold text-primary tracking-[0.3em] mb-3">
          {codigo ?? "------"}
        </p>
        <p className="text-on-surface/50 text-sm">
          {segundosRestantes !== null ? `Muda em ${segundosRestantes}s` : "Carregando…"}
        </p>
        <p className="text-on-surface/40 text-xs mt-4">
          Passe este código pro visitante (WhatsApp, por exemplo). Quem entrar tem no máximo
          30 segundos de acesso à página de prévia, mesmo que já esteja logado no site.
        </p>
      </div>

      <div className="glass-card metric-glow p-8">
        <h2 className="headline-md mb-2 text-on-surface">Conteúdo disponível na prévia</h2>
        <p className="text-on-surface/50 text-sm mb-6">
          Marque o que deve aparecer pra quem entrar com o código.
        </p>

        {conteudos.length === 0 ? (
          <p className="text-on-surface/50 text-sm">Nenhum conteúdo cadastrado ainda.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {conteudos.map((c) => (
              <label
                key={c.id}
                className="flex items-center gap-3 px-4 py-3 rounded-button bg-white/5 hover:bg-white/8 transition-colors cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={c.disponivelPreview}
                  onChange={() => alternarPreview(c.id, c.disponivelPreview)}
                />
                <span className="material-symbols-outlined text-on-surface/40" style={{ fontSize: 18 }} aria-hidden="true">
                  {c.tipo === "VIDEO" ? "videocam" : "photo_camera"}
                </span>
                <span className="text-sm text-on-surface flex-1">{c.titulo}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
