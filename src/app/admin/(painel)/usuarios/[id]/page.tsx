import { notFound } from "next/navigation";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { prisma } from "@/lib/prisma";
import { FormularioAlterarPlano } from "@/components/admin/FormularioAlterarPlano";
import { BotaoBloquearUsuario } from "@/components/admin/BotaoBloquearUsuario";
import { BotaoExcluirUsuario } from "@/components/admin/BotaoExcluirUsuario";

const rotuloStatusPagamento: Record<string, string> = {
  PENDENTE: "Pendente",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
  ESTORNADO: "Estornado",
};

export default async function PaginaDetalheUsuario({ params }: { params: { id: string } }) {
  const usuario = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      assinaturas: { orderBy: { inicioEm: "desc" }, include: { plano: true } },
      pagamentos: { orderBy: { criadoEm: "desc" } },
    },
  });

  if (!usuario) notFound();

  const assinaturaAtual = usuario.assinaturas[0];

  return (
    <div>
      <p className="eyebrow mb-2">Gestão de usuários</p>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display italic text-3xl">{usuario.nome}</h1>
        <BotaoExcluirUsuario id={usuario.id} nome={usuario.nome} />
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <section className="card p-5">
          <p className="eyebrow mb-4">Perfil</p>
          <p className="text-sm text-ink-600">E-mail</p>
          <p className="mb-3">{usuario.email}</p>
          <p className="text-sm text-ink-600">Cadastro</p>
          <p className="mb-4">{format(usuario.criadoEm, "dd/MM/yyyy", { locale: ptBR })}</p>
          <BotaoBloquearUsuario id={usuario.id} bloqueado={usuario.bloqueado} />
        </section>

        <section className="card p-5">
          <p className="eyebrow mb-4">Plano atual</p>
          {assinaturaAtual ? (
            <p className="text-sm text-ink-600 mb-4">
              <span className="text-brass-400">{assinaturaAtual.plano.nome}</span> — vence em{" "}
              {format(assinaturaAtual.vencimentoEm, "dd/MM/yyyy", { locale: ptBR })} (
              {assinaturaAtual.status})
            </p>
          ) : (
            <p className="text-sm text-ink-600 mb-4">Sem assinatura ativa.</p>
          )}
          <FormularioAlterarPlano usuarioId={usuario.id} />
        </section>
      </div>

      <section className="card p-5">
        <p className="eyebrow mb-4">Histórico de pagamentos</p>
        {usuario.pagamentos.length === 0 ? (
          <p className="text-ink-600 text-sm">Nenhum pagamento registrado.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-600 hairline">
                <th className="py-2 font-normal">Data</th>
                <th className="py-2 font-normal">Método</th>
                <th className="py-2 font-normal">Valor</th>
                <th className="py-2 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {usuario.pagamentos.map((p) => (
                <tr key={p.id} className="hairline">
                  <td className="py-2">{format(p.criadoEm, "dd/MM/yyyy", { locale: ptBR })}</td>
                  <td className="py-2">{p.metodo === "PIX" ? "Pix" : "Cartão"}</td>
                  <td className="py-2">
                    {(p.valorCentavos / 100).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td className="py-2">{rotuloStatusPagamento[p.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
