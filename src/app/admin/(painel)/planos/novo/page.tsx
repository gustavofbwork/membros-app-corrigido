import { FormularioPlano } from "@/components/admin/FormularioPlano";

export default function PaginaNovoPlano() {
  return (
    <div>
      <p className="eyebrow mb-2">Gestão de planos</p>
      <h1 className="font-display italic text-3xl mb-8">Novo plano</h1>
      <FormularioPlano />
    </div>
  );
}
