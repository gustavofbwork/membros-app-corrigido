import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FormularioConteudo } from "@/components/admin/FormularioConteudo";

export default async function PaginaEditarConteudo({ params }: { params: { id: string } }) {
  const conteudo = await prisma.conteudo.findUnique({
    where: { id: params.id },
    include: { planos: true },
  });
  if (!conteudo) notFound();

  return (
    <div>
      <p className="eyebrow mb-2">Gestão de conteúdo</p>
      <h1 className="font-display italic text-3xl mb-8">Editar conteúdo</h1>
      <FormularioConteudo conteudo={conteudo} />
    </div>
  );
}
