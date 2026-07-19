"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function formatarPreco(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ConteudoBemVindo() {
  const router = useRouter();
  const params = useSearchParams();
  const pagamentoId = params.get("pagamento");
  const token = params.get("token");

  const [detalhes, setDetalhes] = useState<{ plano: string; valorCentavos: number } | null>(null);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [maiorDeIdade, setMaiorDeIdade] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (!pagamentoId || !token) {
      setErroCarregamento("Link inválido ou incompleto.");
      return;
    }

    fetch(`/api/pagamentos/${pagamentoId}/detalhes?token=${token}`)
      .then(async (r) => {
        const dados = await r.json();
        if (!r.ok) throw new Error(dados.erro ?? "Não foi possível confirmar o pagamento");
        setDetalhes(dados);
      })
      .catch((e) => setErroCarregamento(e.message));
  }, [pagamentoId, token]);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem");
      return;
    }

    setCarregando(true);

    const resposta = await fetch("/api/auth/finalizar-cadastro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pagamentoId, token, nome, email, senha, confirmarSenha, maiorDeIdade }),
    });

    const dados = await resposta.json();
    setCarregando(false);

    if (!resposta.ok) {
      setErro(dados.erro ?? "Não foi possível criar sua conta");
      return;
    }

    router.push("/conteudo");
    router.refresh();
  }

  if (erroCarregamento) {
    return (
      <div className="glass-card p-8 max-w-sm w-full text-center">
        <p className="text-error mb-4">{erroCarregamento}</p>
        <Link href="/planos" className="btn-primary inline-block">Ver planos</Link>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 max-w-sm w-full">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-tertiary/15 flex items-center justify-center mx-auto mb-4">
          <span className="text-tertiary text-2xl">✓</span>
        </div>
        <p className="label-caps text-tertiary mb-2">Pagamento confirmado</p>
        <h1 className="headline-lg text-on-surface mb-2">Assinatura ativada!</h1>
        <p className="text-on-surface/60 text-sm">
          {detalhes ? (
            <>
              Plano <span className="text-primary font-medium">{detalhes.plano}</span> —{" "}
              {formatarPreco(detalhes.valorCentavos)}
            </>
          ) : (
            "Confirmando os detalhes da sua compra…"
          )}
        </p>
        <p className="text-on-surface/60 text-sm mt-3">
          Agora crie sua conta para acessar seu conteúdo exclusivo.
        </p>
      </div>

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
        <input
          type="password"
          placeholder="Confirmar senha"
          value={confirmarSenha}
          onChange={(e) => setConfirmarSenha(e.target.value)}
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

        <button type="submit" className="btn-primary mt-2" disabled={carregando || !detalhes}>
          {carregando ? "Criando conta…" : "Criar conta e acessar"}
        </button>
      </form>
    </div>
  );
}

export default function PaginaBemVindo() {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-6 py-16">
      <Suspense fallback={<p className="text-on-surface/60">Carregando…</p>}>
        <ConteudoBemVindo />
      </Suspense>
    </main>
  );
}
