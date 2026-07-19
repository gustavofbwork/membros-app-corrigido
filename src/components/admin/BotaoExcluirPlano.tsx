"use client";

import { useRouter } from "next/navigation";

export function BotaoExcluirPlano({ id, nome }: { id: string; nome: string }) {
  const router = useRouter();

  async function excluir() {
    if (!confirm(`Excluir o plano "${nome}"? Essa ação não pode ser desfeita.`)) return;
    await fetch(`/api/admin/planos/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button onClick={excluir} className="text-sm text-ink-600 hover:text-red-400 transition-colors">
      Excluir
    </button>
  );
}
