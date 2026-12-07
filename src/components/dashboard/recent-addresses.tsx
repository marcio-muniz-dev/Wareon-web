
import { ArrowRight, MapPin, Package } from "lucide-react";

const recentAddresses = [
  {
    address: "A-01-01-1",
    product: "Produto Exemplo A",
    time: "2 min",
  },
  {
    address: "B-03-02-1",
    product: "Produto Exemplo B",
    time: "5 min",
  },
  {
    address: "C-05-01-2",
    product: "Produto Exemplo C",
    time: "8 min",
  },
];

export function RecentAddresses() {
  return (
    <section className="rounded-2xl border border-[#e3e9f2] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2 border-b border-[#e8edf4] pb-4">
        <div className="flex items-center gap-3">
          <MapPin size={25} className="text-[#0969e8]" fill="#0969e8" />

          <h2 className="text-base font-bold text-[#10213f] sm:text-xl">
            Endereços Recentes
          </h2>
        </div>

        <button
          type="button"
          className="flex shrink-0 items-center gap-1 rounded-md text-xs font-semibold text-[#0969e8] transition-colors hover:text-[#0754b8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0969e8] sm:text-sm"
        >
          Ver todos
          <ArrowRight size={17} />
        </button>
      </div>

      <div>
        {recentAddresses.map((item) => (
          <div
            key={item.address}
            className="flex items-center gap-2 border-b border-[#edf1f6] py-3 last:border-b-0 sm:gap-3"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[#0969e8]">
              <Package size={21} strokeWidth={2.6} />
            </div>

            <span className="shrink-0 text-xs font-bold text-[#10213f] sm:text-sm">
              {item.address}
            </span>

            <span className="min-w-0 flex-1 truncate text-xs text-[#475875] sm:text-sm">
              {item.product}
            </span>

            <span className="shrink-0 text-[10px] text-[#68768c] sm:text-xs">
              {item.time}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
