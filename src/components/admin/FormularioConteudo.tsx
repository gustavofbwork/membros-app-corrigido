"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ConteudoExistente = {
  id: string;
  titulo: string;
  descricao: string | null;
  tipo: "FOTO" | "VIDEO";
  chaveArquivo: string;
  chaveCapa: string | null;
  categoriaId: string | null;
  planos: { planoId: string }[];
};

type Categoria = { id: string; nome: string };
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

export function FormularioConteudo({ conteudo }: { conteudo?: ConteudoExistente }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState(conteudo?.titulo ?? "");
  const [descricao, setDescricao] = useState(conteudo?.descricao ?? "");
  const [tipo, setTipo] = useState<"FOTO" | "VIDEO">(conteudo?.tipo ?? "FOTO");
  const [chaveArquivo, setChaveArquivo] = useState(conteudo?.chaveArquivo ?? "");
  const [chaveCapa, setChaveCapa] = useState(conteudo?.chaveCapa ?? "");
  const [categoriaId, setCategoriaId] = useState(conteudo?.categoriaId ?? "");
  const [novaCategoria, setNovaCategoria] = useState("");
  const [planoIds, setPlanoIds] = useState<string[]>(conteudo?.planos.map((p) => p.planoId) ?? []);

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [progressoArquivo, setProgressoArquivo] = useState<number | null>(null);
  const [progressoCapa, setProgressoCapa] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categorias")
      .then((r) => r.json())
      .then((d) => setCategorias(d.categorias ?? []));
    fetch("/api/admin/planos")
      .then((r) => r.json())
      .then((d) => setPlanos(d.planos ?? []));
  }, []);

  async function enviarArquivo(
    arquivo: File,
    pasta: "conteudo" | "capas",
    aoProgredir: (p: number | null) => void,
    aoFinalizar: (chave: string) => void
  ) {
    setErro(null);
    aoProgredir(0);

    try {
      const resposta = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pasta,
          nomeOriginal: arquivo.name,
          tipoConteudo: arquivo.type || "application/octet-stream",
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao preparar o upload");

      await uploadComProgresso(dados.url, arquivo, aoProgredir);
      aoFinalizar(dados.chave);
      aoProgredir(100);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar o arquivo");
      aoProgredir(null);
    }
  }

  async function criarCategoria() {
    if (!novaCategoria.trim()) return;
    const resposta = await fetch("/api/admin/categorias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: novaCategoria.trim() }),
    });
    if (resposta.ok) {
      const dados = await resposta.json();
      setCategorias((atual) => [...atual, dados.categoria]);
      setCategoriaId(dados.categoria.id);
      setNovaCategoria("");
    }
  }

  function alternarPlano(id: string) {
    setPlanoIds((atual) => (atual.includes(id) ? atual.filter((p) => p !== id) : [...atual, id]));
  }

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    if (!chaveArquivo) {
      setErro("Envie o arquivo principal antes de salvar");
      return;
    }
    setErro(null);
    setCarregando(true);

    const corpo = {
      titulo,
      descricao: descricao || null,
      tipo,
      chaveArquivo,
      chaveCapa: chaveCapa || null,
      categoriaId: categoriaId || null,
      planoIds,
    };

    const resposta = await fetch(
      conteudo ? `/api/admin/conteudo/${conteudo.id}` : "/api/admin/conteudo",
      {
        method: conteudo ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      }
    );

    setCarregando(false);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setErro(dados.erro ?? "Não foi possível salvar o conteúdo");
      return;
    }

    router.push("/admin/conteudo");
    router.refresh();
  }

  const enviando =
    (progressoArquivo !== null && progressoArquivo < 100) ||
    (progressoCapa !== null && progressoCapa < 100);

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-5 max-w-lg">
      <div>
        <label className="text-xs text-ink-600 block mb-1">Título</label>
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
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

      <div>
        <label className="text-xs text-ink-600 block mb-1">Tipo</label>
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as "FOTO" | "VIDEO")}
          className="input-base"
        >
          <option value="FOTO">Foto</option>
          <option value="VIDEO">Vídeo</option>
        </select>
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Arquivo principal</label>
        <input
          type="file"
          accept={tipo === "VIDEO" ? "video/*" : "image/*"}
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            if (arquivo) enviarArquivo(arquivo, "conteudo", setProgressoArquivo, setChaveArquivo);
          }}
          className="input-base file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border-0 file:bg-brass-500 file:text-ink-950 file:text-sm"
        />
        {progressoArquivo !== null && progressoArquivo < 100 && (
          <div className="h-1 bg-ink-700 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-brass-500 transition-all"
              style={{ width: `${progressoArquivo}%` }}
            />
          </div>
        )}
        {chaveArquivo && (
          <p className="text-[11px] text-ink-600 mt-1">
            Arquivo pronto: <span className="text-brass-400 break-all">{chaveArquivo}</span>
          </p>
        )}
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Capa (opcional)</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            if (arquivo) enviarArquivo(arquivo, "capas", setProgressoCapa, setChaveCapa);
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
        {chaveCapa && (
          <p className="text-[11px] text-ink-600 mt-1">
            <span className="text-brass-400 break-all">{chaveCapa}</span>
          </p>
        )}
      </div>

      <div>
        <label className="text-xs text-ink-600 block mb-1">Categoria</label>
        <select
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
          className="input-base mb-2"
        >
          <option value="">Sem categoria</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            value={novaCategoria}
            onChange={(e) => setNovaCategoria(e.target.value)}
            className="input-base"
            placeholder="Criar nova categoria"
          />
          <button type="button" onClick={criarCategoria} className="btn-ghost shrink-0">
            Adicionar
          </button>
        </div>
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

      <button type="submit" className="btn-brass w-fit" disabled={carregando || enviando}>
        {carregando ? "Salvando…" : enviando ? "Enviando arquivo…" : conteudo ? "Salvar alterações" : "Publicar conteúdo"}
      </button>
    </form>
  );
}
