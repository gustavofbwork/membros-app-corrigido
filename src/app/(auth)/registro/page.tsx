"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PaginaRegistro() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [maiorDeIdade, setMaiorDeIdade] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const resposta = await fetch("/api/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha, maiorDeIdade }),
    });

    const dados = await resposta.json();
    setCarregando(false);

    if (!resposta.ok) {
      setErro(dados.erro ?? "Não foi possível concluir o cadastro");
      return;
    }

    router.push("/conteudo");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="max-w-sm w-full glass-card p-8">
        <p className="label-caps text-center mb-2 text-on-surface/60">Nova assinatura</p>
        <h1 className="headline-lg text-center mb-8 text-on-surface">Criar conta</h1>

        <form onSubmit={aoEnviar} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Nome completo"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="input-base"
            required
          />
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
            placeholder="Senha (mínimo 8 caracteres)"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="input-base"
            minLength={8}
            required
          />

          <label className="flex items-start gap-3 text-sm text-on-surface/60">
            <input
              type="checkbox"
              checked={maiorDeIdade}
              onChange={(e) => setMaiorDeIdade(e.target.checked)}
              className="mt-1"
              required
            />
            Confirmo que tenho 18 anos ou mais e li os termos de uso.
          </label>

          {erro && <p className="text-sm text-error">{erro}</p>}

          <button type="submit" className="btn-primary mt-2" disabled={carregando}>
            {carregando ? "Criando conta…" : "Criar conta"}
          </button>
        </form>

        <p className="text-center text-sm text-on-surface/60 mt-6">
          Já tem uma conta?{" "}
          <Link href="/entrar" className="text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
