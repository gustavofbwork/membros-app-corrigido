"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS_MENU = [
  { href: "/admin", rotulo: "Dashboard", icon: "dashboard" },
  { href: "/admin/planos", rotulo: "Planos", icon: "style" },
  { href: "/admin/conteudo", rotulo: "Conteúdo", icon: "perm_media" },
  { href: "/admin/modelos", rotulo: "Modelos", icon: "portrait" },
  { href: "/admin/previas", rotulo: "Prévias", icon: "visibility" },
  { href: "/admin/usuarios", rotulo: "Usuários", icon: "group" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-4 flex flex-col gap-2 overflow-y-auto">
      {ITENS_MENU.map((item) => {
        const ativo = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              ativo
                ? "flex items-center gap-3 px-4 py-3 bg-primary-container text-on-primary-container rounded-button font-semibold transition-all"
                : "flex items-center gap-3 px-4 py-3 text-on-surface/50 hover:text-on-surface hover:bg-white/5 rounded-button transition-all"
            }
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
              {item.icon}
            </span>
            <span className="text-sm">{item.rotulo}</span>
          </Link>
        );
      })}
    </nav>
  );
}
