import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { codigoEhValido, assinarTokenPrevia, COOKIE_PREVIA } from "@/lib/previa";

const esquema = z.object({ codigo: z.string().length(6) });

export async function POST(request: NextRequest) {
  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Digite os 6 dígitos do código" }, { status: 400 });
  }

  if (!codigoEhValido(resultado.data.codigo)) {
    return NextResponse.json({ erro: "Código inválido ou expirado" }, { status: 401 });
  }

  const token = await assinarTokenPrevia();

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_PREVIA, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30, // exatamente os mesmos 30s do token — não sobrevive além disso
  });
  return resposta;
}
