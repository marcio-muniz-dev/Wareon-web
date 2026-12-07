
import { Check } from "lucide-react";

export function SystemStatus() {
  return (
    <section className="flex min-h-[125px] items-center gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-r from-[#e0f8ef] to-[#c8f1e4] p-4 shadow-sm sm:p-5">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#079b68] text-white shadow-lg shadow-emerald-600/20">
        <Check
          size={34}
          strokeWidth={4}
          aria-hidden="true"
        />
      </div>

      <div className="min-w-0">
        <h2 className="text-base font-bold text-[#087d58] sm:text-xl">
          Sistema Online
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-[#426b65] sm:text-sm">
          Última atualização: 01/12/2026 às 23:46
        </p>
      </div>
    </section>
  );
}
