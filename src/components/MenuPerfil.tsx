"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function MenuPerfil() {
  const router = useRouter();
  const [nome, setNome] = useState<string | null>(null);
  const [carregado, setCarregado] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((dados) => setNome(dados?.usuario?.nome ?? null))
      .finally(() => setCarregado(true));
  }, []);

  // Heartbeat de presença: só dispara pra quem está logado, a cada 60s,
  // e imediatamente ao montar. Alimenta "usuários online" e "tempo médio
  // no site" no dashboard do admin.
  useEffect(() => {
    if (!nome) return;

    const enviar = () => fetch("/api/auth/presenca", { method: "POST" }).catch(() => {});
    enviar();
    const intervalo = setInterval(enviar, 60_000);
    return () => clearInterval(intervalo);
  }, [nome]);

  useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("mousedown", aoClicarFora);
    return () => document.removeEventListener("mousedown", aoClicarFora);
  }, []);

  async function sair() {
    await fetch("/api/auth/sair", { method: "POST" });
    setAberto(false);
    router.push("/");
    router.refresh();
  }

  if (!carregado) {
    return <div className="w-9 h-9 rounded-full bg-surface-container/60 animate-pulse" />;
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setAberto((v) => !v)}
        className="w-9 h-9 rounded-full bg-surface-container/60 border border-white/12
                   flex items-center justify-center text-on-surface/80 hover:border-primary/40
                   transition-all"
        aria-label="Menu de perfil"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {aberto && (
        <div className="absolute right-0 mt-2 w-52 glass-card p-2 z-50">
          {nome ? (
            <>
              <p className="px-3 py-2 text-sm text-on-surface/50 truncate">{nome}</p>
              <Link
                href="/painel"
                onClick={() => setAberto(false)}
                className="block px-3 py-2 rounded-card text-sm text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
              >
                Minha Conta
              </Link>
              <Link
                href="/painel"
                onClick={() => setAberto(false)}
                className="block px-3 py-2 rounded-card text-sm text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
              >
                Minha Assinatura
              </Link>
              <Link
                href="/configuracoes"
                onClick={() => setAberto(false)}
                className="block px-3 py-2 rounded-card text-sm text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
              >
                Configurações
              </Link>
              <div className="my-1 border-t border-white/8" />
              <button
                onClick={sair}
                className="w-full text-left px-3 py-2 rounded-card text-sm text-error hover:bg-error/10 transition-all"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                href="/entrar"
                onClick={() => setAberto(false)}
                className="block px-3 py-2 rounded-card text-sm text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
              >
                Entrar
              </Link>
              <Link
                href="/registro"
                onClick={() => setAberto(false)}
                className="block px-3 py-2 rounded-card text-sm text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
              >
                Criar Conta
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
