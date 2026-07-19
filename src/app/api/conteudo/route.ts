import { NextResponse } from "next/server";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { prisma } from "@/lib/prisma";
import { gerarUrlLeitura } from "@/lib/storage";

export async function GET() {
  const sessao = await obterSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  }

  const assinaturaAtiva = await prisma.assinatura.findFirst({
    where: { userId: sessao.sub, status: "ATIVA", vencimentoEm: { gt: new Date() } },
    orderBy: { vencimentoEm: "desc" },
  });

  const conteudos = await prisma.conteudo.findMany({
    orderBy: { criadoEm: "desc" },
    include: { categoria: true, planos: true },
  });

  const resposta = await Promise.all(
    conteudos.map(async (c) => {
      const liberado =
        !!assinaturaAtiva && c.planos.some((p) => p.planoId === assinaturaAtiva.planoId);

      // Capa: URL assinada de curta duração, exibida borrada no front pra quem não tem acesso.
      const urlCapa = c.chaveCapa ? await gerarUrlLeitura(c.chaveCapa, 60 * 15) : null;

      // Arquivo real: só gera a URL assinada se o plano do usuário liberar esse conteúdo.
      const urlArquivo = liberado ? await gerarUrlLeitura(c.chaveArquivo, 60 * 30) : null;

      return {
        id: c.id,
        titulo: c.titulo,
        descricao: c.descricao,
        tipo: c.tipo,
        urlCapa,
        categoria: c.categoria?.nome ?? null,
        liberado,
        urlArquivo,
      };
    })
  );

  return NextResponse.json({ conteudos: resposta, temAssinaturaAtiva: !!assinaturaAtiva });
}
