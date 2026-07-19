"use client";

import { useState } from "react";
import Link from "next/link";

export default function PaginaRecuperarSenha() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);

  async function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    // TODO: implementar POST /api/auth/recuperar-senha que gera um token de
    // redefinição, salva com expiração curta e envia por e-mail (Resend, SES, etc.)
    setEnviado(true);
  }

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="max-w-sm w-full glass-card p-8 text-center">
        <h1 className="headline-lg mb-4 text-on-surface">Recuperar acesso</h1>

        {enviado ? (
          <p className="text-on-surface/60 text-sm">
            Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.
          </p>
        ) : (
          <form onSubmit={aoEnviar} className="flex flex-col gap-4 text-left">
            <input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-base"
              required
            />
            <button type="submit" className="btn-primary">
              Enviar link de recuperação
            </button>
          </form>
        )}

        <p className="text-sm text-on-surface/60 mt-6">
          <Link href="/entrar" className="text-primary hover:underline">
            Voltar para o login
          </Link>
        </p>
      </div>
    </main>
  );
}
