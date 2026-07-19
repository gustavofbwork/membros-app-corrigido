"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Plano = { id: string; nome: string };

type ItemFila = {
  arquivo: File;
  progresso: number; // 0-100, -1 = erro, 101 = concluído
  erro?: string;
};

function uploadComProgresso(url: string, arquivo: File, aoProgredir: (p: number) => void): Promise<void> {
  return new Promise((resolve, rejeitar) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", arquivo.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) aoProgredir(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : rejeitar(xhr.statusText));
    xhr.onerror = () => rejeitar("Falha de rede");
    xhr.send(arquivo);
  });
}

export function UploadEmMassa() {
  const router = useRouter();
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [planoIds, setPlanoIds] = useState<string[]>([]);
  const [fila, setFila] = useState<ItemFila[]>([]);
  const [arrastando, setArrastando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/planos")
      .then((r) => r.json())
      .then((d) => setPlanos(d.planos ?? []));
  }, []);

  function adicionarArquivos(lista: FileList | null) {
    if (!lista) return;
    const novos = Array.from(lista).map((arquivo) => ({ arquivo, progresso: 0 }));
    setFila((atual) => [...atual, ...novos]);
  }

  function alternarPlano(id: string) {
    setPlanoIds((atual) => (atual.includes(id) ? atual.filter((p) => p !== id) : [...atual, id]));
  }

  async function iniciarUpload() {
    if (fila.length === 0 || planoIds.length === 0) return;
    setEnviando(true);

    for (let i = 0; i < fila.length; i++) {
      const item = fila[i];
      if (item.progresso === 101) continue; // já concluído

      try {
        const ehVideo = item.arquivo.type.startsWith("video");

        const resposta = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pasta: "conteudo",
            nomeOriginal: item.arquivo.name,
            tipoConteudo: item.arquivo.type || "application/octet-stream",
          }),
        });
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao preparar upload");

        await uploadComProgresso(dados.url, item.arquivo, (p) => {
          setFila((atual) => atual.map((it, idx) => (idx === i ? { ...it, progresso: p } : it)));
        });

        const criacao = await fetch("/api/admin/conteudo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titulo: item.arquivo.name.replace(/\.[^/.]+$/, ""),
            tipo: ehVideo ? "VIDEO" : "FOTO",
            chaveArquivo: dados.chave,
            planoIds,
          }),
        });
        if (!criacao.ok) throw new Error("Falha ao registrar conteúdo");

        setFila((atual) => atual.map((it, idx) => (idx === i ? { ...it, progresso: 101 } : it)));
      } catch (e) {
        setFila((atual) =>
          atual.map((it, idx) =>
            idx === i ? { ...it, progresso: -1, erro: e instanceof Error ? e.message : "Erro" } : it
          )
        );
      }
    }

    setEnviando(false);
    router.refresh();
  }

  const concluidos = fila.filter((i) => i.progresso === 101).length;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          adicionarArquivos(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
          arrastando ? "border-primary bg-primary/5" : "border-white/15 hover:border-white/25"
        }`}
      >
        <span className="material-symbols-outlined text-on-surface/40 block mb-2" style={{ fontSize: 36 }} aria-hidden="true">
          cloud_upload
        </span>
        <p className="text-on-surface text-sm font-medium">Arraste e solte arquivos aqui</p>
        <p className="text-on-surface/50 text-xs mt-1">ou clique pra selecionar (JPG, PNG, MP4)</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => adicionarArquivos(e.target.files)}
        />
      </div>

      {fila.length > 0 && (
        <div className="mt-4 flex flex-col gap-2 max-h-60 overflow-y-auto">
          {fila.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 text-xs bg-white/5 rounded-button px-3 py-2">
              <span className="text-on-surface/70 truncate flex-1">{item.arquivo.name}</span>
              {item.progresso === 101 ? (
                <span className="material-symbols-outlined text-tertiary" style={{ fontSize: 16 }} aria-hidden="true">
                  check_circle
                </span>
              ) : item.progresso === -1 ? (
                <span className="text-error" title={item.erro}>
                  erro
                </span>
              ) : (
                <div className="w-20 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${item.progresso}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <p className="text-sm font-medium text-on-surface mb-2">Vincular aos planos:</p>
        <div className="flex flex-wrap gap-4">
          {planos.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm text-on-surface/70">
              <input type="checkbox" checked={planoIds.includes(p.id)} onChange={() => alternarPlano(p.id)} />
              {p.nome}
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <p className="text-xs text-on-surface/50">
          {fila.length > 0 && `${concluidos}/${fila.length} concluídos`}
        </p>
        <button
          onClick={iniciarUpload}
          disabled={enviando || fila.length === 0 || planoIds.length === 0}
          className="btn-primary disabled:opacity-40"
        >
          {enviando ? "Enviando…" : "Iniciar Upload"}
        </button>
      </div>
    </div>
  );
}
