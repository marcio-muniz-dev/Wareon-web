
import { Bell, ChevronDown, Search } from "lucide-react";

export function DesktopHeader() {
  return (
    <header className="hidden h-[92px] items-center justify-between border-b border-[#e5eaf2] bg-white px-8 lg:flex">
      <div className="flex h-[52px] w-full max-w-[620px] items-center gap-3 rounded-xl bg-[#edf1fa] px-5">
        <Search size={23} className="text-[#475875]" />

        <input
          type="search"
          placeholder="Buscar por SKU, endereço ou produto..."
          className="w-full bg-transparent text-sm text-[#10213f] outline-none placeholder:text-[#68768c]"
        />
      </div>

      <div className="ml-6 flex items-center gap-6">
        <div className="relative">
          <Bell size={25} className="text-[#10213f]" />

          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            3
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#061936] text-lg font-semibold text-white">
            JD
          </div>

          <span className="text-sm font-semibold text-[#10213f]">
            João Silva
          </span>

          <ChevronDown size={17} className="text-[#10213f]" />
        </div>
      </div>
    </header>
  );
}
