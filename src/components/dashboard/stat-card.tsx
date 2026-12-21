
import { TrendingUp, type LucideIcon } from "lucide-react";

export type StatItem = {
  title: string;
  value: string;
  trend?: string;
  detail?: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
};

interface StatCardProps {
  stat: StatItem;
}

export function StatCard({ stat }: StatCardProps) {
  const Icon = stat.icon;

  return (
    <article className="flex min-w-0 items-center gap-2 rounded-xl border border-[#e3e9f2] bg-white p-3 shadow-sm sm:gap-4 sm:p-4 lg:p-5">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-[70px] sm:w-[70px] ${stat.iconBackground}`}
      >
        <Icon
          size={24}
          strokeWidth={2.7}
          className={`${stat.iconColor} sm:h-9 sm:w-9`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs font-medium leading-tight text-[#34435d] sm:text-sm lg:text-base">
          {stat.title}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xl font-bold leading-none text-[#10213f] sm:text-[30px]">
            {stat.value}
          </span>

          {stat.trend && (
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 sm:text-sm">
              <TrendingUp size={15} />
              {stat.trend}
            </span>
          )}

          {stat.detail && (
            <span className="rounded-md bg-[#edf2fa] px-2 py-0.5 text-xs text-[#475875] sm:text-sm">
              {stat.detail}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
