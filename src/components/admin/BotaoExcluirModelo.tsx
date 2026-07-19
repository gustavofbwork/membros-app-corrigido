"use client";

import { useRouter } from "next/navigation";

export function BotaoExcluirModelo({ id, nome }: { id: string; nome: string }) {
  const router = useRouter();

  async function excluir() {
    if (!confirm(`Excluir "${nome}"? Essa ação não pode ser desfeita.`)) return;
    await fetch(`/api/admin/modelos/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button
      onClick={excluir}
      className="flex-1 text-center py-2 bg-ink-900 hover:bg-red-900 text-red-400 rounded"
    >
      Deletar
    </button>
  );
}
