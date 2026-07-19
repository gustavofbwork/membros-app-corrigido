"use client";

import { useRouter } from "next/navigation";

export function BotaoExcluirConteudo({ id, titulo }: { id: string; titulo: string }) {
  const router = useRouter();

  async function excluir() {
    if (!confirm(`Excluir "${titulo}"? Essa ação não pode ser desfeita.`)) return;
    await fetch(`/api/admin/conteudo/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button onClick={excluir} className="text-sm text-ink-600 hover:text-red-400 transition-colors">
      Excluir
    </button>
  );
}
