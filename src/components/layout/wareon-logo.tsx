import { Package, Warehouse, Zap } from "lucide-react";

interface WareonLogoProps {
  vertical?: boolean;
}

export function WareonLogo({ vertical = false }: WareonLogoProps) {
  return (
    <div
      className={`flex items-center gap-2 ${
        vertical ? "flex-col" : "flex-row"
      }`}
    >
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center text-sky-400">
        <Warehouse size={48} strokeWidth={2.2} />

        <Package
          size={21}
          className="absolute bottom-1 text-white"
          strokeWidth={2.5}
        />
      </div>

      <div className={vertical ? "text-center" : ""}>
        <div className="flex items-center justify-center text-[25px] font-black leading-none tracking-tight text-white">
          WARE
          <Zap size={21} fill="#fbbf24" color="#fbbf24" />
          N
        </div>

        <p className="mt-1 whitespace-nowrap text-[8px] font-semibold tracking-wide text-white">
          SMART WAREHOUSE MANAGEMENT
        </p>
      </div>
    </div>
  );
}