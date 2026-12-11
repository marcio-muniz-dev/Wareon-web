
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
  { id: "Configurações", label: "Configurações", icon: Settings },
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
    <nav className="fixed inset-x-0 bottom-0 z-40 overflow-x-auto border-t border-[#e3e9f2] bg-white/95 px-2 pb-2 pt-2 shadow-[0_-5px_20px_rgba(15,35,65,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex min-w-max max-w-xl items-center justify-around">
        {mobileNavigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveItem(item.id)}
              className={`flex min-w-[58px] flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold sm:text-xs ${
                active
                  ? "bg-[#0969e8] text-white"
                  : "text-[#102c5a]"
              }`}
            >
              <Icon size={23} strokeWidth={2.5} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
