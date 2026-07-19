import { redirect } from "next/navigation";
import { obterSessaoAtual } from "@/lib/sessao-atual";

export async function exigirSessaoAdmin() {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    redirect("/admin/entrar");
  }
  return sessao;
}
