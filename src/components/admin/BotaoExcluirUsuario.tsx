"use client";

import { useRouter } from "next/navigation";

export function BotaoExcluirUsuario({ id, nome }: { id: string; nome: string }) {
  const router = useRouter();

  async function excluir() {
    if (
      !confirm(
        `Excluir "${nome}"? Isso apaga o histórico de assinaturas e pagamentos dele. Essa ação não pode ser desfeita.`
      )
    )
      return;

    const resposta = await fetch(`/api/admin/usuarios/${id}`, { method: "DELETE" });
    if (resposta.ok) {
      router.push("/admin/usuarios");
      router.refresh();
    } else {
      const dados = await resposta.json();
      alert(dados.erro ?? "Não foi possível excluir este usuário");
    }
  }

  return (
    <button onClick={excluir} className="text-sm text-red-400 hover:underline">
      Excluir usuário
    </button>
  );
}
