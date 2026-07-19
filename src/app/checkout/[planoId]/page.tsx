"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type EstadoCobranca = {
  pagamentoId: string;
  checkoutToken: string | null;
  qrCode: string;
  qrCodeBase64: string;
  valorCentavos: number;
};

export default function PaginaCheckout() {
  const params = useParams<{ planoId: string }>();
  const router = useRouter();
  const [cobranca, setCobranca] = useState<EstadoCobranca | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch("/api/pagamentos/criar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planoId: params.planoId }),
    })
      .then(async (r) => {
        const dados = await r.json();
        if (!r.ok) throw new Error(dados.erro ?? "Não foi possível gerar a cobrança");
        setCobranca(dados);
      })
      .catch((e) => setErro(e.message));
  }, [params.planoId]);

  useEffect(() => {
    if (!cobranca) return;

    intervalRef.current = setInterval(async () => {
      const r = await fetch(`/api/pagamentos/${cobranca.pagamentoId}/status`);
      const dados = await r.json();
      if (dados.status === "APROVADO") {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (cobranca.checkoutToken) {
          router.push(`/bem-vindo?pagamento=${cobranca.pagamentoId}&token=${cobranca.checkoutToken}`);
        } else {
          router.push("/painel");
        }
        router.refresh();
      }
    }, 4000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [cobranca, router]);

  function copiarCodigo() {
    if (!cobranca) return;
    navigator.clipboard.writeText(cobranca.qrCode);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-white/8 backdrop-blur-glass">
        <div className="max-w-7xl mx-auto px-8 h-16 flex items-center">
          <Link href="/" className="headline-md text-primary">Plataforma</Link>
        </div>
      </header>
      <main className="max-w-sm mx-auto px-6 py-16 text-center">
        <p className="label-caps mb-2 text-on-surface/60">Pagamento via Pix</p>
        <h1 className="headline-lg mb-8 text-on-surface">Finalizar assinatura</h1>

        {erro && <p className="text-sm text-error mb-4">{erro}</p>}

        {!cobranca && !erro && (
          <div className="glass-card p-8">
            <p className="text-on-surface/60 text-sm">Gerando cobrança…</p>
          </div>
        )}

        {cobranca && (
          <div className="glass-card p-8 flex flex-col items-center gap-4">
            <p className="headline-lg text-primary">
              {(cobranca.valorCentavos / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cobranca.qrCodeBase64}
              alt="QR code Pix"
              className="w-56 h-56 bg-white p-2 rounded-card"
            />
            <button onClick={copiarCodigo} className="btn-primary w-full">
              {copiado ? "Código copiado!" : "Copiar código Pix"}
            </button>
            <p className="text-xs text-on-surface/50">
              Aguardando confirmação do pagamento — isso atualiza automaticamente assim que
              você pagar.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
