"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ModeloExistente = {
  id: string;
  nome: string;
  bio: string | null;
  chaveFotoCapa: string | null;
  planos: { planoId: string }[];
};

type Plano = { id: string; nome: string };

function uploadComProgresso(
  urlAssinada: string,
  arquivo: File,
  aoProgredir: (percentual: number) => void
): Promise<void> {
  return new Promise((resolve, rejeitar) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", urlAssinada);
    xhr.setRequestHeader("Content-Type", arquivo.type);
    xhr.upload.onprogress = (evento) => {
      if (evento.lengthComputable) {
        aoProgredir(Math.round((evento.loaded / evento.total) * 100));
      }
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : rejeitar(xhr.statusText));
    xhr.onerror = () => rejeitar("Falha de rede durante o upload");
    xhr.send(arquivo);
  });
}

export function FormularioModelo({ modelo }: { modelo?: ModeloExistente }) {
  const router = useRouter();
  const [nome, setNome] = useState(modelo?.nome ?? "");
  const [bio, setBio] = useState(modelo?.bio ?? "");
  const [chaveFotoCapa, setChaveFotoCapa] = useState(modelo?.chaveFotoCapa ?? "");
  const [planoIds, setPlanoIds] = useState<string[]>(modelo?.planos.map((p) => p.planoId) ?? []);

  const [planos, setPlanos] = useState<Plano[]>([]);
  const [progressoCapa, setProgressoCapa] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    fetch("/api/admin/planos")
      .then((r) => r.json())
      .then((d) => setPlanos(d.planos ?? []));
  }, []);

  async function enviarCapa(arquivo: File) {
    setErro(null);
    setProgressoCapa(0);

    try {
      const resposta = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pasta: "capas",
          nomeOriginal: arquivo.name,
          tipoConteudo: arquivo.type || "application/octet-stream",
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao preparar o upload");

      await uploadComProgresso(dados.url, arquivo, setProgressoCapa);
      setChaveFotoCapa(dados.chave);
      setProgressoCapa(100);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar a capa");
      setProgressoCapa(null);
    }
  }

  function alternarPlano(id: string) {
    setPlanoIds((atual) => (atual.includes(id) ? atual.filter((p) => p !== id) : [...atual, id]));
  }

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) {
      setErro("Nome da modelo é obrigatório");
      return;
    }
    setErro(null);
    setCarregando(true);

    const corpo = {
      nome,
      bio: bio || null,
      chaveFotoCapa: chaveFotoCapa || null,
      planoIds,
    };

    const resposta = await fetch(
      modelo ? `/api/admin/modelos/${modelo.id}` : "/api/admin/modelos",
      {
        method: modelo ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      }
    );

    setCarregando(false);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setErro(dados.erro ?? "Não foi possível salvar o modelo");
      return;
    }

    router.push("/admin/modelos");
    router.refresh();
  }

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-5 max-w-lg">
      <div>
        <label className="text-xs text-ink-600 block mb-1">Nome</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="input-base"
          placeholder="Nome da modelo"
          required
        />
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Bio / Descrição</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="input-base"
          placeholder="Fale um pouco sobre a modelo"
          rows={3}
        />
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Foto de Capa</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            if (arquivo) enviarCapa(arquivo);
          }}
          className="input-base file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border-0 file:bg-ink-700 file:text-bone file:text-sm"
        />
        {progressoCapa !== null && progressoCapa < 100 && (
          <div className="h-1 bg-ink-700 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-brass-500 transition-all"
              style={{ width: `${progressoCapa}%` }}
            />
          </div>
        )}
        {chaveFotoCapa && (
          <p className="text-[11px] text-ink-600 mt-1">
            <span className="text-brass-400 break-all">{chaveFotoCapa}</span>
          </p>
        )}
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-2">Planos com acesso</label>
        {planos.length === 0 ? (
          <p className="text-sm text-ink-600">Nenhum plano cadastrado ainda.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {planos.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={planoIds.includes(p.id)}
                  onChange={() => alternarPlano(p.id)}
                />
                {p.nome}
              </label>
            ))}
          </div>
        )}
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <button
        type="submit"
        className="btn-brass w-fit"
        disabled={carregando || (progressoCapa !== null && progressoCapa < 100)}
      >
        {carregando ? "Salvando…" : progressoCapa !== null && progressoCapa < 100 ? "Enviando capa…" : modelo ? "Salvar alterações" : "Adicionar modelo"}
      </button>
    </form>
  );
}
