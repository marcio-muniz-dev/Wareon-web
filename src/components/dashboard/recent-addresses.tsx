
import { ArrowRight, MapPin, Package } from "lucide-react";
import type { Product } from "@/types/product";

interface RecentAddressesProps {
  products?: Product[];
  loading?: boolean;
  onViewAll?: () => void;
}

function formatTime(date: string) {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Data indisponível";
  }

  const elapsed = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(elapsed / 60000);

  if (minutes < 1) return "Agora";
  if (minutes < 60) return `há ${minutes} min`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `há ${hours} h`;

  const days = Math.floor(hours / 24);

  return `há ${days} d`;
}

export function RecentAddresses({
  products = [],
  loading = false,
  onViewAll,
}: RecentAddressesProps) {
  const recentAddresses = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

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
          onClick={onViewAll}
          className="flex shrink-0 items-center gap-1 rounded-md text-xs font-semibold text-[#0969e8] transition-colors hover:text-[#0754b8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0969e8] sm:text-sm"
        >
          Ver todos
          <ArrowRight size={17} />
        </button>
      </div>

      <div>
        {loading ? (
          <p className="py-6 text-center text-sm text-[#68768c]">
            Carregando produtos...
          </p>
        ) : recentAddresses.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#68768c]">
            Nenhum produto cadastrado.
          </p>
        ) : (
          recentAddresses.map((item) => (
            <div
              key={item._id}
              className="flex items-center gap-2 border-b border-[#edf1f6] py-3 last:border-b-0 sm:gap-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[#0969e8]">
                <Package size={21} strokeWidth={2.6} />
              </div>

              <span className="shrink-0 text-xs font-bold text-[#10213f] sm:text-sm">
                {item.address}
              </span>

              <span className="min-w-0 flex-1 truncate text-xs text-[#475875] sm:text-sm">
                {item.sku}
              </span>

              <span className="shrink-0 text-[10px] text-[#68768c] sm:text-xs">
                {formatTime(item.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
