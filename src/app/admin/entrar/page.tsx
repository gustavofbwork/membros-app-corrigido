"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function FormularioEntrarAdmin() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const resposta = await fetch("/api/auth/entrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });

    const dados = await resposta.json();
    setCarregando(false);

    if (!resposta.ok) {
      setErro(dados.erro ?? "Não foi possível entrar");
      return;
    }

    const destino = params.get("redirecionarPara") || "/admin";
    router.push(destino);
    router.refresh();
  }

  return (
    <div className="max-w-xs w-full glass-card p-8">
      <p className="label-caps text-center mb-2 text-on-surface/60">Acesso restrito</p>
      <h1 className="headline-md text-center mb-8 text-on-surface">Painel Administrativo</h1>

      <form onSubmit={aoEnviar} className="flex flex-col gap-4">
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-base"
          required
        />
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="input-base"
          required
        />

        {erro && <p className="text-sm text-error">{erro}</p>}

        <button type="submit" className="btn-primary mt-2" disabled={carregando}>
          {carregando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}

export default function PaginaEntrarAdmin() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-surface">
      <Suspense fallback={<p className="text-on-surface/60">Carregando…</p>}>
        <FormularioEntrarAdmin />
      </Suspense>
    </main>
  );
}
