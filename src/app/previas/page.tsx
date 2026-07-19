"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function FormularioPrevias() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expirado = searchParams.get("expirado") === "1";
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const resposta = await fetch("/api/previas/entrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo }),
    });

    setCarregando(false);

    if (!resposta.ok) {
      const dados = await resposta.json();
      setErro(dados.erro ?? "Não foi possível validar o código");
      return;
    }

    router.push("/previas/ver");
  }

  return (
    <div className="max-w-sm w-full glass-card p-8 text-center">
      <span className="material-symbols-outlined text-primary mb-3 inline-block" style={{ fontSize: 32 }} aria-hidden="true">
        visibility
      </span>
      <h1 className="headline-lg text-on-surface mb-2">Prévias</h1>
      <p className="text-on-surface/60 text-sm mb-8">
        Digite o código de acesso que você recebeu. O acesso dura no máximo 30 segundos.
      </p>

      {expirado && (
        <p className="text-sm text-premium-amber bg-premium-amber/10 border border-premium-amber/20 rounded-button px-4 py-2 mb-4">
          Seu tempo de prévia acabou. Peça um novo código.
        </p>
      )}

      <form onSubmit={aoEnviar} className="flex flex-col gap-4">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
          className="input-base text-center text-2xl tracking-[0.4em] font-bold"
          required
        />

        {erro && <p className="text-sm text-error">{erro}</p>}

        <button type="submit" className="btn-primary" disabled={carregando || codigo.length !== 6}>
          {carregando ? "Verificando…" : "Acessar prévia"}
        </button>
      </form>

      <p className="text-sm text-on-surface/50 mt-6">
        <Link href="/planos" className="text-primary hover:underline">
          Ver planos completos
        </Link>
      </p>
    </div>
  );
}

export default function PaginaPrevias() {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-6">
      <Suspense fallback={<p className="text-on-surface/60">Carregando…</p>}>
        <FormularioPrevias />
      </Suspense>
    </main>
  );
}
