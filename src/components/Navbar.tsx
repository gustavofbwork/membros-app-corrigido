"use client";

import Link from "next/link";
import { MenuPerfil } from "./MenuPerfil";

export function Navbar({ nome }: { nome?: string }) {
  return (
    <header className="border-b border-white/8 backdrop-blur-glass sticky top-0 z-50 bg-surface/80">
      <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
        <Link href="/conteudo" className="headline-md text-primary">
          Plataforma
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/conteudo" className="text-on-surface/70 hover:text-primary transition-colors">
            Conteúdo
          </Link>
          <MenuPerfil />
        </nav>
      </div>
    </header>
  );
}
