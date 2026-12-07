
import { Bell, ChevronDown, Search } from "lucide-react";

import { WareonLogo } from "./wareon-logo";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex flex-col gap-3 border-b border-blue-400/30 bg-gradient-to-r from-[#061936] to-[#084da7] px-4 py-3 lg:hidden">
      <div className="flex items-center justify-between">
        <WareonLogo />

        <div className="flex items-center gap-4">
          <div className="relative">
            <Bell size={24} className="text-white" />

            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              3
            </span>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-300/50 bg-[#061936] text-sm font-semibold text-white">
            JD
          </div>

          <ChevronDown size={17} className="text-white" />
        </div>
      </div>

      <div className="flex h-11 w-full items-center gap-3 rounded-xl bg-[#edf1fa] px-4">
        <Search size={20} className="shrink-0 text-[#475875]" />

        <input
          type="search"
          placeholder="Buscar por SKU, endereço ou produto..."
          aria-label="Buscar por SKU, endereço ou produto"
          className="w-full min-w-0 bg-transparent text-sm text-[#10213f] outline-none placeholder:text-[#68768c]"
        />
      </div>
    </header>
  );
}
