import { cookies } from "next/headers";
import { COOKIE_NAME, verificarSessao } from "@/lib/auth";

export async function obterSessaoAtual() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verificarSessao(token);
}
