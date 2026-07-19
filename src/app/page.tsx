import Link from "next/link";
import { MenuPerfil } from "@/components/MenuPerfil";

export default function Home() {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="border-b border-white/8 backdrop-blur-glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="headline-md text-primary">Plataforma</h1>
            <p className="text-on-surface/60 text-sm">Conteúdo Premium</p>
          </div>
          <MenuPerfil />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-8 py-20">
        <div className="max-w-2xl text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">
                Conteúdo Exclusivo
              </span>
            </h2>
            <p className="text-on-surface/70 text-lg leading-relaxed">
              Acesse fotos e vídeos premium com planos que se encaixam no seu orçamento.
              Escolha o seu nível de acesso e comece a explorar agora.
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Link href="/planos" className="btn-primary">
              Ver planos e assinar
            </Link>
          </div>

          <div className="pt-12 grid grid-cols-3 gap-8">
            {[
              { label: "Modelos", value: "150+" },
              { label: "Fotos", value: "10K+" },
              { label: "Vídeos", value: "500+" },
            ].map((stat) => (
              <div key={stat.label} className="glass-card p-6">
                <p className="text-2xl font-bold text-primary">{stat.value}</p>
                <p className="text-on-surface/60 text-sm mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/8 bg-charcoal/50 backdrop-blur-glass">
        <div className="max-w-7xl mx-auto px-8 py-8 text-center text-on-surface/50 text-sm">
          <p>© 2026 Plataforma Premium. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
