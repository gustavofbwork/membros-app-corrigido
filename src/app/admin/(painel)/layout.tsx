import Link from "next/link";
import { exigirSessaoAdmin } from "@/lib/sessao-admin";
import { LogoutAdminBotao } from "@/components/admin/LogoutAdminBotao";
import { SidebarNav } from "@/components/admin/SidebarNav";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const sessao = await exigirSessaoAdmin();

  return (
    <div className="min-h-screen bg-surface">
      <aside className="h-screen w-64 fixed left-0 top-0 bg-charcoal/90 border-r border-white/8 backdrop-blur-glass flex flex-col p-4 gap-2 z-50">
        <div className="mb-8 mt-4 px-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center border border-white/8 shrink-0">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 22 }} aria-hidden="true">
              admin_panel_settings
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="headline-md text-primary truncate">Premium Admin</h2>
            <p className="text-[11px] text-on-surface/50">Platform Controller</p>
          </div>
        </div>

        <SidebarNav />

        <div className="mt-auto px-2 pt-4 border-t border-white/8">
          <p className="px-2 text-sm font-medium text-on-surface mb-3 truncate">{sessao.nome}</p>
          <LogoutAdminBotao />
        </div>
      </aside>

      <div className="md:ml-64">
        <header className="fixed top-0 right-0 left-0 md:left-64 h-16 bg-charcoal/80 border-b border-white/8 backdrop-blur-glass z-40 flex justify-between items-center px-6">
          <h1 className="headline-md text-primary">Admin Console</h1>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/40"
                style={{ fontSize: 18 }}
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="text"
                placeholder="Buscar…"
                className="bg-white/5 border border-white/8 rounded-full pl-10 pr-4 py-2 text-sm text-on-surface
                           placeholder:text-on-surface/40 focus:outline-none focus:border-primary/50 transition-all w-56"
              />
            </div>
            <button
              className="text-on-surface/60 hover:text-primary transition-colors p-2 rounded-full hover:bg-white/5"
              aria-label="Notificações"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
                notifications
              </span>
            </button>
            <Link
              href="/admin"
              className="w-8 h-8 rounded-full bg-primary-container/30 border border-white/8 flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }} aria-hidden="true">
                person
              </span>
            </Link>
          </div>
        </header>

        <main className="pt-24 px-6 pb-12 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
