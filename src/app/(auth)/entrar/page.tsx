"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function FormularioEntrar() {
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

    const destino = params.get("redirecionarPara") || "/conteudo";
    router.push(destino);
    router.refresh();
  }

  return (
    <div className="max-w-sm w-full glass-card p-8">
      <p className="label-caps text-center mb-2 text-on-surface/60">Bem-vindo de volta</p>
      <h1 className="headline-lg text-center mb-8 text-on-surface">Entrar</h1>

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

      <p className="text-center text-sm text-on-surface/60 mt-6">
        Esqueceu a senha?{" "}
        <Link href="/recuperar-senha" className="text-primary hover:underline">
          Recuperar acesso
        </Link>
      </p>
      <p className="text-center text-sm text-on-surface/60 mt-2">
        Ainda não é assinante?{" "}
        <Link href="/registro" className="text-primary hover:underline">
          Criar conta
        </Link>
      </p>
    </div>
  );
}

export default function PaginaEntrar() {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-6">
      <Suspense fallback={<p className="text-on-surface/60">Carregando…</p>}>
        <FormularioEntrar />
      </Suspense>
    </main>
  );
}
