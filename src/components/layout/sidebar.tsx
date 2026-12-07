import {
  Boxes,
  FileText,
  Home as HomeIcon,
  Mic,
  Package,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { WareonLogo } from "./wareon-logo";
import type { NavigationId } from "../../types/navigation";

type NavigationItem = {
  id: NavigationId;
  label: string;
  icon: LucideIcon;
};

const navigationItems: NavigationItem[] = [
  { id: "Dashboard", label: "Dashboard", icon: HomeIcon },
  { id: "Produtos", label: "Produtos", icon: Package },
  { id: "Estoque", label: "Estoque", icon: Boxes },
  { id: "Relatórios", label: "Relatórios", icon: FileText },
  {
    id: "Configurações",
    label: "Configurações",
    icon: Settings,
  },
];

interface SidebarProps {
  activeItem: NavigationId;
  setActiveItem: (item: NavigationId) => void;
}
export function Sidebar({
  activeItem,
  setActiveItem,
}: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-[#061936] px-5 py-8 lg:flex">
      <div className="mb-10">
        <WareonLogo vertical />
      </div>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveItem(item.id)}
              className={`flex h-[58px] items-center gap-4 rounded-xl px-4 text-left text-sm font-medium transition-colors ${
                active
                  ? "bg-[#0969e8] text-white shadow-lg shadow-blue-950/20"
                  : "text-slate-200 hover:bg-[#102b50]"
              }`}
            >
              <Icon size={23} strokeWidth={2.4} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-blue-400/20 bg-gradient-to-br from-[#123f7a] to-[#0c2852] p-4">
        <div className="flex items-center gap-3">
          <Mic size={32} className="text-sky-300" />

          <div>
            <p className="text-sm font-semibold text-white">
              Entrada por Voz
            </p>

            <p className="mt-1 text-xs text-blue-100">
              Pressione para falar
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
