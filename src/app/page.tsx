
"use client";

import { useEffect, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  MapPin,
  Package,
} from "lucide-react";
import {
  eachDayOfInterval,
  endOfDay,
  format,
  startOfDay,
  subDays,
} from "date-fns";

import { Sidebar } from "../components/layout/sidebar";
import { DesktopHeader } from "../components/layout/desktop-header";
import { MobileHeader } from "../components/layout/mobile-header";
import { MobileNavigation } from "../components/layout/mobile-navigation";

import { WelcomeBanner } from "../components/dashboard/welcome-banner";
import type { StatItem } from "../components/dashboard/stat-card";
import { Statistics } from "../components/dashboard/statistics";
import {
  MovementChart,
  type MovementChartPeriod,
  type MovementChartSeries,
} from "../components/dashboard/movement-chart";
import { RecentAddresses } from "../components/dashboard/recent-addresses";
import { QuickActions } from "../components/dashboard/quick-actions";
import { SystemStatus } from "../components/dashboard/system-status";

import { ProductManagement } from "../components/products/product-management";
import { StockManagement } from "../components/products/stock-management";
import { ProductImportDialog } from "../components/products/product-import-dialog";
import { ReportsManagement } from "../components/reports/reports-management";

import type { NavigationId } from "../types/navigation";
import { useProducts } from "@/hooks/use-products";
import { getMovements } from "@/services/movementService";

export default function Home() {
  const [activeItem, setActiveItem] =
    useState<NavigationId>("Dashboard");

  const [searchValue, setSearchValue] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  const [movementChartPeriod, setMovementChartPeriod] =
    useState<MovementChartPeriod>("7");

  const [movementChartLabels, setMovementChartLabels] =
    useState<string[]>([]);

  const [movementChartSeries, setMovementChartSeries] =
    useState<MovementChartSeries[]>([
      {
        name: "Unidades movimentadas",
        color: "#0969e8",
        values: [],
      },
    ]);

  const [movementChartLoading, setMovementChartLoading] =
    useState(true);

  const [movementChartError, setMovementChartError] =
    useState<string | null>(null);

  const [todayMovementCount, setTodayMovementCount] = useState(0);

  const {
    products,
    searchResults,
    loading,
    searchLoading,
    error,
    searchError,
    searchProducts,
    addProduct,
    editProduct,
    removeProduct,
    refreshProducts,
  } = useProducts();

  const totalStockQuantity = products.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  const activeSectorCount = new Set(
    products
      .map((product) =>
        product.address.trim().charAt(0).toUpperCase(),
      )
      .filter((sector) => /^[A-K]$/.test(sector)),
  ).size;

  const productsUnavailable =
    products.length === 0 && (loading || Boolean(error));

  const statistics: StatItem[] = [
    {
      title: "Total de Produtos",
      value: productsUnavailable
        ? loading
          ? "..."
          : "—"
        : products.length.toLocaleString("pt-BR"),
      icon: Package,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-100",
    },
    {
      title: "Unidades em Estoque",
      value: productsUnavailable
        ? loading
          ? "..."
          : "—"
        : totalStockQuantity.toLocaleString("pt-BR"),
      icon: Boxes,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-100",
    },
    {
      title: "Setores Ativos",
      value: productsUnavailable
        ? loading
          ? "..."
          : "—"
        : activeSectorCount.toLocaleString("pt-BR"),
      detail: productsUnavailable ? undefined : "de 11 possíveis",
      icon: MapPin,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-100",
    },
    {
      title: "Movimentações Hoje",
      value: movementChartLoading
        ? "..."
        : movementChartError
          ? "—"
          : todayMovementCount.toLocaleString("pt-BR"),
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-100",
    },
  ];

  useEffect(() => {
    if (activeItem !== "Dashboard") {
      return;
    }

    let cancelled = false;

    const numberOfDays = Number(movementChartPeriod);
    const today = new Date();

    const startDate = startOfDay(
      subDays(today, numberOfDays - 1),
    );

    const endDate = endOfDay(today);

    const days = eachDayOfInterval({
      start: startDate,
      end: endDate,
    });

    getMovements({
      startDate,
      endDate,
    })
      .then((movements) => {
        if (cancelled) {
          return;
        }

        const todayKey = format(today, "yyyy-MM-dd");

        const movementsFromToday = movements.filter((movement) => {
          const movementDate = new Date(movement.createdAt);

          return (
            !Number.isNaN(movementDate.getTime()) &&
            format(movementDate, "yyyy-MM-dd") === todayKey
          );
        });

        setTodayMovementCount(movementsFromToday.length);
        setMovementChartError(null);

        const totalsByDay = new Map<string, number>();

        days.forEach((day) => {
          totalsByDay.set(format(day, "yyyy-MM-dd"), 0);
        });

        movements.forEach((movement) => {
          if (
            movement.type !== "ENTRY" &&
            movement.type !== "EXIT"
          ) {
            return;
          }

          const movementDate = new Date(movement.createdAt);

          if (Number.isNaN(movementDate.getTime())) {
            return;
          }

          const dayKey = format(movementDate, "yyyy-MM-dd");

          const currentTotal = totalsByDay.get(dayKey);

          if (currentTotal === undefined) {
            return;
          }

          totalsByDay.set(
            dayKey,
            currentTotal + (movement.quantity ?? 0),
          );
        });

        setMovementChartLabels(
          days.map((day) => format(day, "dd/MM")),
        );

        setMovementChartSeries([
          {
            name: "Unidades movimentadas",
            color: "#0969e8",
            values: days.map(
              (day) =>
                totalsByDay.get(format(day, "yyyy-MM-dd")) ?? 0,
            ),
          },
        ]);
      })
      .catch(() => {
        if (!cancelled) {
          setMovementChartError(
            "Não foi possível carregar as movimentações do gráfico.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setMovementChartLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeItem, movementChartPeriod]);

  function handleActiveItemChange(item: NavigationId) {
    if (item === activeItem) {
      return;
    }

    if (item === "Dashboard") {
      setMovementChartLoading(true);
      setMovementChartError(null);
    }

    setActiveItem(item);
  }

  function handleMovementChartPeriodChange(
    period: MovementChartPeriod,
  ) {
    if (period === movementChartPeriod) {
      return;
    }

    setMovementChartPeriod(period);
    setMovementChartLoading(true);
    setMovementChartError(null);
  }

  function handleSearchChange(value: string) {
    setSearchValue(value);
    setHasSearched(false);
  }

  async function handleSearch() {
    const search = searchValue.trim();

    if (!search) {
      setHasSearched(false);
      return;
    }

    await searchProducts(search);
    setHasSearched(true);
  }

  return (
    <div className="min-h-screen bg-[#f3f6fc] text-[#10213f]">
      <Sidebar
        activeItem={activeItem}
        setActiveItem={handleActiveItemChange}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <DesktopHeader
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onSearch={handleSearch}
          products={searchResults}
          loading={searchLoading}
          hasSearched={hasSearched}
        />

        <MobileHeader
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onSearch={handleSearch}
          products={searchResults}
          loading={searchLoading}
          hasSearched={hasSearched}
        />

        <main className="mx-auto max-w-[1600px] px-3 pb-28 pt-5 sm:px-5 lg:px-7 lg:pb-8">
          {activeItem === "Produtos" ? (
            <ProductManagement
              products={products}
              loading={loading}
              error={error}
              addProduct={addProduct}
              editProduct={editProduct}
              removeProduct={removeProduct}
            />
          ) : activeItem === "Estoque" ? (
            <StockManagement
              products={products}
              searchResults={searchResults}
              loading={loading}
              searchLoading={searchLoading}
              error={error}
              searchError={searchError}
              searchProducts={searchProducts}
            />
          ) : activeItem === "Relatórios" ? (
            <ReportsManagement />
          ) : (
            <>
              <WelcomeBanner />

              <Statistics statistics={statistics} />

              <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
                {movementChartLoading ? (
                  <section className="flex min-h-[280px] items-center justify-center rounded-2xl border border-[#e3e9f2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                      Carregando movimentações...
                    </p>
                  </section>
                ) : movementChartError ? (
                  <section
                    role="alert"
                    className="flex min-h-[280px] items-center justify-center rounded-2xl border border-red-100 bg-white p-5 shadow-sm"
                  >
                    <p className="text-sm text-red-600">
                      {movementChartError}
                    </p>
                  </section>
                ) : (
                  <MovementChart
                    title="Movimentação de Estoque"
                    labels={movementChartLabels}
                    series={movementChartSeries}
                    period={movementChartPeriod}
                    onPeriodChange={handleMovementChartPeriodChange}
                  />
                )}

                <RecentAddresses
                  products={products}
                  loading={loading}
                  onViewAll={() => handleActiveItemChange("Estoque")}
                />
              </section>

              {error && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
                <QuickActions
                  onCreateProduct={() =>
                    handleActiveItemChange("Produtos")
                  }
                  onViewStock={() =>
                    handleActiveItemChange("Estoque")
                  }
                  onGenerateReport={() =>
                    handleActiveItemChange("Relatórios")
                  }
                  onImportData={() => setIsImportDialogOpen(true)}
                />

                <SystemStatus />
              </section>
            </>
          )}
        </main>
      </div>

      <MobileNavigation
        activeItem={activeItem}
        setActiveItem={handleActiveItemChange}
      />

      <ProductImportDialog
        open={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        onImported={refreshProducts}
      />
    </div>
  );
}
