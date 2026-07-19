"use client";

import { useRouter } from "next/navigation";

export function LogoutAdminBotao() {
  const router = useRouter();

  async function sair() {
    await fetch("/api/auth/sair", { method: "POST" });
    router.push("/admin/entrar");
    router.refresh();
  }

  return (
    <button
      onClick={sair}
      className="w-full flex items-center gap-3 px-4 py-3 text-error hover:bg-error/10 rounded-button transition-all text-sm font-semibold"
    >
      <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
        logout
      </span>
      Sair
    </button>
  );
}
