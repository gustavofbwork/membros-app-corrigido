import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assinarSessao, COOKIE_NAME } from "@/lib/auth";

const esquemaRegistro = z.object({
  nome: z.string().min(2, "Informe seu nome completo"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(8, "A senha precisa ter no mínimo 8 caracteres"),
  maiorDeIdade: z.literal(true, {
    errorMap: () => ({ message: "É necessário confirmar que você é maior de 18 anos" }),
  }),
});

export async function POST(request: NextRequest) {
  const corpo = await request.json();
  const resultado = esquemaRegistro.safeParse(corpo);

  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { nome, email, senha } = resultado.data;

  const existente = await prisma.user.findUnique({ where: { email } });
  if (existente) {
    return NextResponse.json({ erro: "Este e-mail já está cadastrado" }, { status: 409 });
  }

  const senhaHash = await bcrypt.hash(senha, 12);

  const usuario = await prisma.user.create({
    data: { nome, email, senhaHash, maiorDeIdade: true },
  });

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
