import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assinarSessao, COOKIE_NAME } from "@/lib/auth";

const esquema = z
  .object({
    pagamentoId: z.string(),
    token: z.string(),
    nome: z.string().min(2, "Informe seu nome completo"),
    email: z.string().email("E-mail inválido"),
    senha: z.string().min(8, "A senha precisa ter no mínimo 8 caracteres"),
    confirmarSenha: z.string(),
    maiorDeIdade: z.literal(true, {
      errorMap: () => ({ message: "É necessário confirmar que você é maior de 18 anos" }),
    }),
  })
  .refine((dados) => dados.senha === dados.confirmarSenha, {
    message: "As senhas não coincidem",
    path: ["confirmarSenha"],
  });

/**
 * Último passo do fluxo "compra antes de conta": recebe o pagamento já
 * aprovado (identificado por pagamentoId + checkoutToken), cria o usuário,
 * vincula a assinatura/pagamento anônimos a essa conta nova e já faz login
 * automático.
 */
export async function POST(request: NextRequest) {
  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);

  if (!resultado.success) {
    return NextResponse.json(
      { erro: resultado.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }

  const { pagamentoId, token, nome, email, senha } = resultado.data;

  const pagamento = await prisma.pagamento.findUnique({
    where: { id: pagamentoId },
    include: { assinatura: true },
  });

  if (
    !pagamento ||
    !pagamento.assinatura ||
    pagamento.assinatura.checkoutToken !== token ||
    pagamento.userId
  ) {
    return NextResponse.json({ erro: "Compra não encontrada ou já vinculada a uma conta" }, { status: 404 });
  }

  if (pagamento.status !== "APROVADO") {
    return NextResponse.json({ erro: "Pagamento ainda não foi confirmado" }, { status: 409 });
  }

  const existente = await prisma.user.findUnique({ where: { email } });
  if (existente) {
    return NextResponse.json(
      {
        erro:
          "Este e-mail já tem uma conta cadastrada. Entre com sua senha existente e fale com o suporte para vincular esta assinatura à sua conta.",
      },
      { status: 409 }
    );
  }

  const senhaHash = await bcrypt.hash(senha, 12);

  const usuario = await prisma.$transaction(async (tx) => {
    const novoUsuario = await tx.user.create({
      data: { nome, email, senhaHash, maiorDeIdade: true },
    });

    await tx.assinatura.update({
      where: { id: pagamento.assinatura!.id },
      data: { userId: novoUsuario.id, checkoutToken: null },
    });

    await tx.pagamento.update({
      where: { id: pagamento.id },
      data: { userId: novoUsuario.id },
    });

    return novoUsuario;
  });

  const jwt = await assinarSessao({ sub: usuario.id, role: usuario.role, nome: usuario.nome });

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return resposta;
}
