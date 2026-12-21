
"use client";

import {
  BarChart3,
  Boxes,
  Home as HomeIcon,
  Mic,
  Package,
  Settings,
  type LucideIcon,
} from "lucide-react";

import type { NavigationId } from "../../types/navigation";

type NavigationItem = {
  id: NavigationId;
  label: string;
  icon: LucideIcon;
};

const mobileNavigationItems: NavigationItem[] = [
  { id: "Dashboard", label: "Início", icon: HomeIcon },
  { id: "Produtos", label: "Produtos", icon: Package },
  { id: "Estoque", label: "Estoque", icon: Boxes },
  { id: "Relatórios", label: "Relatórios", icon: BarChart3 },
  { id: "Configurações", label: "Config.", icon: Settings },
  { id: "Voz", label: "Voz", icon: Mic },
];

interface MobileNavigationProps {
  activeItem: NavigationId;
  setActiveItem: (item: NavigationId) => void;
}

export function MobileNavigation({
  activeItem,
  setActiveItem,
}: MobileNavigationProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e9f2] bg-white/95 px-1 pb-2 pt-2 shadow-[0_-5px_20px_rgba(15,35,65,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto grid w-full max-w-xl grid-cols-6 items-center gap-0.5">
        {mobileNavigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveItem(item.id)}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[9px] font-semibold whitespace-nowrap transition-colors sm:text-[10px] ${
                active
                  ? "bg-[#0969e8] text-white"
                  : "text-[#102c5a]"
              }`}
            >
              <Icon size={21} strokeWidth={2.5} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
