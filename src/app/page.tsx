
"use client";
import Image from "next/image";

import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Bell,
  BarChart3,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Home as HomeIcon,
  MapPin,
  Mic,
  Package,
  Plus,
  Search,
  Settings,
  TrendingUp,
  Warehouse,
  Zap,
  type LucideIcon,
} from "lucide-react";

type NavigationItem = {
  label: string;
  icon: LucideIcon;
};

type StatItem = {
  title: string;
  value: string;
  trend?: string;
  detail?: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
};

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", icon: HomeIcon },
  { label: "Produtos", icon: Package },
  { label: "Estoque", icon: Boxes },
  { label: "Relatórios", icon: FileText },
  { label: "Configurações", icon: Settings },
];

const mobileNavigationItems: NavigationItem[] = [
  { label: "Início", icon: HomeIcon },
  { label: "Produtos", icon: Package },
  { label: "Relatórios", icon: BarChart3 },
  { label: "Configurações", icon: Settings },
  { label: "Voz", icon: Mic },
];

const statistics: StatItem[] = [
  {
    title: "Total de Produtos",
    value: "1.250",
    trend: "+12%",
    icon: Package,
    iconColor: "text-blue-600",
    iconBackground: "bg-blue-100",
  },
  {
    title: "Itens em Estoque",
    value: "98.5%",
    trend: "+2%",
    icon: Boxes,
    iconColor: "text-amber-600",
    iconBackground: "bg-amber-100",
  },
  {
    title: "Setores Ativos",
    value: "11",
    detail: "A a K",
    icon: MapPin,
    iconColor: "text-blue-600",
    iconBackground: "bg-blue-100",
  },
  {
    title: "Movimentações Hoje",
    value: "482",
    trend: "+8%",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
    iconBackground: "bg-emerald-100",
  },
];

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

function WareonLogo({ vertical = false }: { vertical?: boolean }) {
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

function WarehouseBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-y-0 right-0 w-[55%] overflow-hidden"
    >
      <Image
        src="/wareon-warehouse-banner.webp"
        alt=""
        fill
        priority
        sizes="55vw"
        className="object-cover object-center"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#07336f] via-[#07336f]/25 to-transparent" />

      <div className="absolute inset-y-0 -left-8 w-20 skew-x-[-25deg] bg-blue-600/70" />

      <div className="absolute inset-y-0 left-2 w-8 skew-x-[-25deg] bg-sky-400/40" />
    </div>
  );
}

function Sidebar({
  activeItem,
  setActiveItem,
}: {
  activeItem: string;
  setActiveItem: (item: string) => void;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-[#061936] px-5 py-8 lg:flex">
      <div className="mb-10">
        <WareonLogo vertical />
      </div>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeItem === item.label;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActiveItem(item.label)}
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

function DesktopHeader() {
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

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-blue-400/30 bg-gradient-to-r from-[#061936] to-[#084da7] px-4 py-3 lg:hidden">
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
    </header>
  );
}

function WelcomeBanner() {
  return (
    <section className="relative isolate mb-6 flex min-h-[155px] items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#061936] via-[#063b83] to-[#0875e7] px-5 py-7 shadow-sm sm:min-h-[176px] sm:px-9">
      <WarehouseBackdrop />

      <div className="relative z-10 max-w-[75%] sm:max-w-[65%]">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[36px]">
          Bem-vindo ao Wareon!
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-[21px]">
          Seu estoque sempre organizado e sob controle.
        </p>
      </div>
    </section>
  );
}

function StatCard({ stat }: { stat: StatItem }) {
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
        <p className="truncate text-[10px] font-medium text-[#34435d] sm:text-sm lg:text-base">
          {stat.title}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xl font-bold leading-none text-[#10213f] sm:text-[30px]">
            {stat.value}
          </span>

          {stat.trend && (
            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 sm:text-sm">
              <TrendingUp size={15} />
              {stat.trend}
            </span>
          )}

          {stat.detail && (
            <span className="rounded-md bg-[#edf2fa] px-2 py-0.5 text-[10px] text-[#475875] sm:text-sm">
              {stat.detail}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Statistics() {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {statistics.map((stat) => (
        <StatCard key={stat.title} stat={stat} />
      ))}
    </section>
  );
}

function MovementChart() {
  const chartPoints = [
    [60, 145],
    [150, 105],
    [240, 80],
    [330, 112],
    [420, 77],
    [510, 112],
    [600, 78],
  ];

  const linePoints = chartPoints.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <section className="rounded-2xl border border-[#e3e9f2] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 size={26} className="text-[#0969e8]" strokeWidth={3} />

          <h2 className="text-base font-bold text-[#10213f] sm:text-xl">
            Movimentação de Estoque
          </h2>
        </div>

        <select
          aria-label="Período do gráfico"
          defaultValue="7"
          className="rounded-full border border-[#dfe6f0] bg-white px-3 py-2 text-xs text-[#34435d] outline-none sm:text-sm"
        >
          <option value="7">Últimos 7 dias</option>
          <option value="15">Últimos 15 dias</option>
          <option value="30">Últimos 30 dias</option>
        </select>
      </div>

      <div className="w-full">
        <svg
          viewBox="0 0 650 220"
          preserveAspectRatio="none"
          className="h-[190px] w-full sm:h-[220px]"
          role="img"
          aria-label="Gráfico ilustrativo da movimentação de estoque nos últimos sete dias"
        >
          <defs>
            <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0969e8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0969e8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[25, 65, 105, 145, 185].map((y, index) => (
            <g key={y}>
              <line
                x1="60"
                y1={y}
                x2="625"
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />

              <text
                x="48"
                y={y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="12"
              >
                {["1.000", "750", "500", "250", "0"][index]}
              </text>
            </g>
          ))}

          {chartPoints.map(([x]) => (
            <line
              key={x}
              x1={x}
              y1="25"
              x2={x}
              y2="185"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          <polygon
            points={`60,185 ${linePoints} 600,185`}
            fill="url(#chartFill)"
          />

          <polyline
            points={linePoints}
            fill="none"
            stroke="#0969e8"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chartPoints.map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="4.5"
              fill="white"
              stroke="#0969e8"
              strokeWidth="3"
            />
          ))}

          {["Ter", "Qua", "Qui", "Sex", "Sáb", "Dom", "Seg"].map(
            (day, index) => (
              <text
                key={day}
                x={chartPoints[index][0]}
                y="212"
                textAnchor="middle"
                fill="#475569"
                fontSize="12"
              >
                {day}
              </text>
            ),
          )}
        </svg>
      </div>
    </section>
  );
}

function RecentAddresses() {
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
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0969e8] sm:text-sm"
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

function QuickActions() {
  const actions = [
    {
      label: "Cadastrar Produto",
      icon: Plus,
      primary: true,
    },
    {
      label: "Consultar Estoque",
      icon: Search,
    },
    {
      label: "Gerar Relatório",
      icon: FileText,
    },
    {
      label: "Exportar Dados",
      icon: ArrowDownToLine,
    },
  ];

  return (
    <section className="hidden rounded-2xl border border-[#e3e9f2] bg-white p-5 shadow-sm lg:block">
      <div className="mb-3 flex items-center gap-3">
        <Zap size={23} className="text-[#0969e8]" fill="#0969e8" />

        <h2 className="text-lg font-bold text-[#10213f]">
          Ações Rápidas
        </h2>
      </div>

      <div className="flex flex-wrap gap-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <div
              key={action.label}
              className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold ${
                action.primary
                  ? "bg-[#0969e8] text-white"
                  : "bg-[#e8efff] text-[#0646a3]"
              }`}
            >
              <Icon size={21} />
              {action.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SystemStatus() {
  return (
    <section className="flex min-h-[125px] items-center gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-r from-[#e0f8ef] to-[#c8f1e4] p-5 shadow-sm">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#079b68] text-white shadow-lg shadow-emerald-600/20">
        <Check size={34} strokeWidth={4} />
      </div>

      <div>
        <h2 className="text-base font-bold text-[#087d58] sm:text-xl">
          Sistema Online
        </h2>

        <p className="mt-1 text-xs text-[#426b65] sm:text-sm">
          Última atualização: 01/12/2026 às 23:46
        </p>
      </div>
    </section>
  );
}

function MobileNavigation({
  activeItem,
  setActiveItem,
}: {
  activeItem: string;
  setActiveItem: (item: string) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e9f2] bg-white/95 px-2 pb-2 pt-2 shadow-[0_-5px_20px_rgba(15,35,65,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-around">
        {mobileNavigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeItem === item.label;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActiveItem(item.label)}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold sm:text-xs ${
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

export default function Home() {
  const [activeItem, setActiveItem] = useState("Dashboard");

  const mobileActiveItem =
    activeItem === "Dashboard" ? "Início" : activeItem;

  return (
    <div className="min-h-screen bg-[#f3f6fc] text-[#10213f]">
      <Sidebar
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <DesktopHeader />
        <MobileHeader />

        <main className="mx-auto max-w-[1600px] px-3 pb-28 pt-5 sm:px-5 lg:px-7 lg:pb-8">
          <WelcomeBanner />

          <Statistics />

          <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            <MovementChart />
            <RecentAddresses />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            <QuickActions />
            <SystemStatus />
          </section>
        </main>
      </div>

      <MobileNavigation
        activeItem={mobileActiveItem}
        setActiveItem={setActiveItem}
      />
    </div>
  );
}
