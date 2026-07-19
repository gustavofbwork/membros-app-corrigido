import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FormularioPlano } from "@/components/admin/FormularioPlano";

export default async function PaginaEditarPlano({ params }: { params: { id: string } }) {
  const plano = await prisma.plano.findUnique({ where: { id: params.id } });
  if (!plano) notFound();

  return (
    <div>
      <p className="eyebrow mb-2">Gestão de planos</p>
      <h1 className="font-display italic text-3xl mb-8">Editar plano</h1>
      <FormularioPlano
        plano={{
          ...plano,
          promocaoInicio: plano.promocaoInicio?.toISOString() ?? null,
          promocaoFim: plano.promocaoFim?.toISOString() ?? null,
        }}
      />
    </div>
  );
}
