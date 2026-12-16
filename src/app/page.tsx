
"use client";

import { useState } from "react";
import {
  Boxes,
  CheckCircle2,
  MapPin,
  Package,
} from "lucide-react";

import { Sidebar } from "../components/layout/sidebar";
import { DesktopHeader } from "../components/layout/desktop-header";
import { MobileHeader } from "../components/layout/mobile-header";
import { MobileNavigation } from "../components/layout/mobile-navigation";

import { WelcomeBanner } from "../components/dashboard/welcome-banner";
import type { StatItem } from "../components/dashboard/stat-card";
import { Statistics } from "../components/dashboard/statistics";
import { MovementChart } from "../components/dashboard/movement-chart";
import { RecentAddresses } from "../components/dashboard/recent-addresses";
import { QuickActions } from "../components/dashboard/quick-actions";
import { SystemStatus } from "../components/dashboard/system-status";

import { ProductManagement } from "../components/products/product-management";
import { StockManagement } from "../components/products/stock-management";
import { ReportsManagement } from "../components/reports/reports-management";

import type { NavigationId } from "../types/navigation";
import { useProducts } from "@/hooks/use-products";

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

export default function Home() {
  const [activeItem, setActiveItem] =
    useState<NavigationId>("Dashboard");

  const [searchValue, setSearchValue] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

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
  } = useProducts();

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
        setActiveItem={setActiveItem}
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
                <MovementChart />

                <RecentAddresses
                  products={products}
                  loading={loading}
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
                  onCreateProduct={() => setActiveItem("Produtos")}
                  onViewStock={() => setActiveItem("Estoque")}
                  onGenerateReport={() => setActiveItem("Relatórios")}
                />

                <SystemStatus />
              </section>
            </>
          )}
        </main>
      </div>

      <MobileNavigation
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />
    </div>
  );
}
