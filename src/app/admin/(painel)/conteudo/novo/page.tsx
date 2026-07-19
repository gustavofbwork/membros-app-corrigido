import { FormularioConteudo } from "@/components/admin/FormularioConteudo";

export default function PaginaNovoConteudo() {
  return (
    <div>
      <p className="eyebrow mb-2">Gestão de conteúdo</p>
      <h1 className="font-display italic text-3xl mb-8">Novo conteúdo</h1>
      <FormularioConteudo />
    </div>
  );
}
