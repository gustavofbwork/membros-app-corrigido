import { exigirSessaoAdmin } from "@/lib/sessao-admin";
import { prisma } from "@/lib/prisma";
import { PainelPrevias } from "@/components/admin/PainelPrevias";

export default async function PaginaAdminPrevias() {
  await exigirSessaoAdmin();

  const conteudos = await prisma.conteudo.findMany({
    select: { id: true, titulo: true, tipo: true, disponivelPreview: true },
    orderBy: { criadoEm: "desc" },
  });

  return (
    <div>
      <div className="mb-8">
        <p className="eyebrow mb-2">Acesso temporário</p>
        <h1 className="headline-lg text-on-surface">Prévias</h1>
      </div>

      <PainelPrevias conteudosIniciais={conteudos} />
    </div>
  );
}
