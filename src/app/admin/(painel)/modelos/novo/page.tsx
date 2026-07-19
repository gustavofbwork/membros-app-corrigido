import Link from "next/link";
import { exigirSessaoAdmin } from "@/lib/sessao-admin";
import { FormularioModelo } from "@/components/admin/FormularioModelo";

export default async function PaginaNovoModelo() {
  await exigirSessaoAdmin();

  return (
    <div>
      <Link href="/admin/modelos" className="text-brass-400 hover:underline text-sm mb-6 inline-block">
        ← Voltar para modelos
      </Link>

      <div className="mb-8">
        <p className="eyebrow mb-2">Novo modelo</p>
        <h1 className="font-display italic text-3xl">Adicionar modelo</h1>
      </div>

      <div className="max-w-lg">
        <FormularioModelo />
      </div>
    </div>
  );
}
