"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function ContagemRegressivaPrevia({ expiraEmMs }: { expiraEmMs: number }) {
  const router = useRouter();
  const [restanteMs, setRestanteMs] = useState(expiraEmMs - Date.now());

  useEffect(() => {
    const intervalo = setInterval(() => {
      const restante = expiraEmMs - Date.now();
      setRestanteMs(restante);
      if (restante <= 0) {
        clearInterval(intervalo);
        router.push("/previas?expirado=1");
        router.refresh();
      }
    }, 250);
    return () => clearInterval(intervalo);
  }, [expiraEmMs, router]);

  const segundos = Math.max(0, Math.ceil(restanteMs / 1000));

  return (
    <div className="fixed top-4 right-4 z-50 glass-card px-4 py-2 flex items-center gap-2">
      <span className="material-symbols-outlined text-premium-amber" style={{ fontSize: 18 }} aria-hidden="true">
        timer
      </span>
      <span className="text-on-surface text-sm font-mono font-semibold">0:{segundos.toString().padStart(2, "0")}</span>
    </div>
  );
}
