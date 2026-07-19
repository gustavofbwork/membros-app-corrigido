import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verificarSessao } from "@/lib/auth";
import { COOKIE_PREVIA, verificarTokenPrevia } from "@/lib/previa";

// Conteúdo pago: sem login (ou sem assinatura, checado na própria página),
// manda direto pra página de planos — o objetivo é converter em venda, não
// pedir login.
const ROTAS_CONTEUDO = ["/conteudo", "/modelos", "/videos", "/galeria", "/downloads"];

// Área de conta: sem login, manda pro login normal.
const ROTAS_CONTA = ["/painel", "/configuracoes"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Painel administrativo: separado da área do cliente, exige role ADMIN ---
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/entrar") return NextResponse.next();

    const token = request.cookies.get(COOKIE_NAME)?.value;
    const sessao = token ? await verificarSessao(token) : null;

    if (!sessao) {
      const url = new URL("/admin/entrar", request.url);
      url.searchParams.set("redirecionarPara", pathname);
      return NextResponse.redirect(url);
    }

    if (sessao.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/conteudo", request.url));
    }

    return NextResponse.next();
  }

  // --- Conteúdo pago: exige login; assinatura ativa é checada na página ---
  if (ROTAS_CONTEUDO.some((rota) => pathname.startsWith(rota))) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const sessao = token ? await verificarSessao(token) : null;

    if (!sessao) {
      return NextResponse.redirect(new URL("/planos", request.url));
    }

    return NextResponse.next();
  }

  // --- Área de conta (perfil, assinatura, histórico) ---
  if (ROTAS_CONTA.some((rota) => pathname.startsWith(rota))) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const sessao = token ? await verificarSessao(token) : null;

    if (!sessao) {
      const url = new URL("/entrar", request.url);
      url.searchParams.set("redirecionarPara", pathname);
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // --- /previas/ver: acesso próprio de 60s, independente do login da conta ---
  if (pathname.startsWith("/previas/ver")) {
    const token = request.cookies.get(COOKIE_PREVIA)?.value;
    const payload = token ? await verificarTokenPrevia(token) : null;

    if (!payload) {
      const url = new URL("/previas", request.url);
      url.searchParams.set("expirado", "1");
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // --- /checkout e /bem-vindo são públicos de propósito: comprar não exige conta ---
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/painel/:path*",
    "/configuracoes/:path*",
    "/conteudo/:path*",
    "/modelos/:path*",
    "/videos/:path*",
    "/galeria/:path*",
    "/downloads/:path*",
    "/previas/ver/:path*",
    "/admin/:path*",
  ],
};
