"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ABAS = [
  { href: "/conteudo", rotulo: "Início", icone: "home" },
  { href: "/planos", rotulo: "VIP", icone: "star" },
  { href: "/modelos", rotulo: "Modelos", icone: "group" },
  { href: "/painel", rotulo: "Perfil", icone: "person" },
];

export function BarraNavegacaoMobile() {
  const pathname = usePathname();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 glass-card bg-surface/80 border-t border-white/8
                 flex justify-around items-center py-2 max-w-[380px] mx-auto h-[68px] z-50 px-2"
    >
      {ABAS.map((aba) => {
        const ativo = pathname.startsWith(aba.href);
        return (
          <Link
            key={aba.href}
            href={aba.href}
            className={
              ativo
                ? "flex flex-col items-center gap-1 text-[11px] font-medium p-2 text-primary"
                : "flex flex-col items-center gap-1 text-[11px] font-medium p-2 text-on-surface/50 hover:text-on-surface/80 transition-colors"
            }
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: 24,
                fontVariationSettings: ativo ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 400",
              }}
              aria-hidden="true"
            >
              {aba.icone}
            </span>
            <span>{aba.rotulo}</span>
          </Link>
        );
      })}
    </div>
  );
}
