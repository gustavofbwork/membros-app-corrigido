"use client";

import { useRouter } from "next/navigation";

export function BotaoBloquearUsuario({ id, bloqueado }: { id: string; bloqueado: boolean }) {
  const router = useRouter();

  async function alternar() {
    await fetch(`/api/admin/usuarios/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bloqueado: !bloqueado }),
    });
    router.refresh();
  }

  return (
    <button onClick={alternar} className={bloqueado ? "btn-brass" : "btn-ghost"}>
      {bloqueado ? "Liberar acesso" : "Bloquear acesso"}
    </button>
  );
}
