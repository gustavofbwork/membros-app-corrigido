import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assinarSessao, COOKIE_NAME } from "@/lib/auth";

const esquemaLogin = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(1, "Informe sua senha"),
});

export async function POST(request: NextRequest) {
  const corpo = await request.json();
  const resultado = esquemaLogin.safeParse(corpo);

  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { email, senha } = resultado.data;

  const usuario = await prisma.user.findUnique({ where: { email } });
  if (!usuario) {
    return NextResponse.json({ erro: "E-mail ou senha incorretos" }, { status: 401 });
  }

  if (usuario.bloqueado) {
    return NextResponse.json({ erro: "Este acesso foi bloqueado. Fale com o suporte." }, { status: 403 });
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
  if (!senhaValida) {
    return NextResponse.json({ erro: "E-mail ou senha incorretos" }, { status: 401 });
  }

  const token = await assinarSessao({ sub: usuario.id, role: usuario.role, nome: usuario.nome });

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return resposta;
}
