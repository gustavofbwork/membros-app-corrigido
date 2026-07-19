type Conteudo = {
  id: string;
  titulo: string;
  descricao: string | null;
  tipo: "FOTO" | "VIDEO";
  urlCapa: string | null;
  categoria: string | null;
  liberado: boolean;
};

export function CartaoConteudo({ conteudo }: { conteudo: Conteudo }) {
  return (
    <div className="glass-card overflow-hidden group">
      <div className="relative aspect-[4/5] bg-charcoal">
        {conteudo.urlCapa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={conteudo.urlCapa}
            alt=""
            className={`w-full h-full object-cover ${
              conteudo.liberado ? "" : "blur-md scale-105 opacity-70"
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-on-surface/40 text-xs">
            sem capa
          </div>
        )}

        {!conteudo.liberado && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/60">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="1" stroke="#c0c1ff" strokeWidth="1.4" />
              <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="#c0c1ff" strokeWidth="1.4" />
            </svg>
            <span className="label-caps text-primary">Exclusivo do plano</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="label-caps mb-1 text-on-surface/50">{conteudo.categoria ?? conteudo.tipo}</p>
        <h3 className="title-sm text-on-surface leading-snug">{conteudo.titulo}</h3>
        {conteudo.descricao && (
          <p className="text-sm text-on-surface/60 mt-1 line-clamp-2">{conteudo.descricao}</p>
        )}
      </div>
    </div>
  );
}
