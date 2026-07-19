import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { obterSessaoAtual } from "@/lib/sessao-atual";
import { gerarUrlUpload } from "@/lib/storage";

const esquema = z.object({
  pasta: z.enum(["conteudo", "capas"]),
  nomeOriginal: z.string().min(1),
  tipoConteudo: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const sessao = await obterSessaoAtual();
  if (!sessao || sessao.role !== "ADMIN") {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const corpo = await request.json();
  const resultado = esquema.safeParse(corpo);
  if (!resultado.success) {
    return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  }

  try {
    const { url, chave } = await gerarUrlUpload(resultado.data);
    return NextResponse.json({ url, chave });
  } catch (erro) {
    console.error(erro);
    return NextResponse.json(
      { erro: "Não foi possível gerar a URL de upload — confira as variáveis STORAGE_* no .env" },
      { status: 500 }
    );
  }
}
