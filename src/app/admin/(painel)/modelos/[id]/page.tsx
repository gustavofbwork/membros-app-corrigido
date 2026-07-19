import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirSessaoAdmin } from "@/lib/sessao-admin";
import { prisma } from "@/lib/prisma";
import { FormularioModelo } from "@/components/admin/FormularioModelo";

export default async function PaginaEditarModelo({ params }: { params: { id: string } }) {
  await exigirSessaoAdmin();

  const modelo = await prisma.modelo.findUnique({
    where: { id: params.id },
    include: { planos: true },
  });

  if (!modelo) {
    notFound();
  }

  return (
    <div>
      <Link href="/admin/modelos" className="text-brass-400 hover:underline text-sm mb-6 inline-block">
        ← Voltar para modelos
      </Link>

      <div className="mb-8">
        <p className="eyebrow mb-2">Editar modelo</p>
        <h1 className="font-display italic text-3xl">{modelo.nome}</h1>
      </div>

      <div className="max-w-lg">
        <FormularioModelo modelo={modelo} />
      </div>
    </div>
  );
}
