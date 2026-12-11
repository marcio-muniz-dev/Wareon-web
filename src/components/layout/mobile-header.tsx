
"use client";

import { useRef } from "react";
import { Bell, ChevronDown, Search } from "lucide-react";
import { WareonLogo } from "./wareon-logo";
import type { Product } from "@/types/product";

interface MobileHeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void | Promise<void>;
  products: Product[];
  loading: boolean;
  hasSearched: boolean;
}

// Formata endereços automaticamente.
function formatSearchValue(value: string): string {
  const uppercaseValue = value.toUpperCase();
  const normalized = uppercaseValue.replace(/[\s,-]/g, "");

  if (!normalized) return "";

  const sector = normalized.charAt(0);
  const remainder = normalized.slice(1);

  // Setores especiais G e J: G-02-E ou J-05-D.
  if (sector === "G" || sector === "J") {
    if (!/^\d{0,2}[ED]?$/.test(remainder)) {
      return uppercaseValue;
    }

    const hasEnding = /[ED]$/.test(remainder);
    const digits = hasEnding
      ? remainder.slice(0, -1)
      : remainder;
    const ending = hasEnding ? remainder.slice(-1) : "";

    return [sector, digits, ending].filter(Boolean).join("-");
  }

  // Demais setores: A-15-02-1.
  if (!/^[A-FHIK]$/.test(sector)) {
    return uppercaseValue;
  }

  if (!/^\d{0,5}$/.test(remainder)) {
    return uppercaseValue;
  }

  const parts = [sector];

  if (remainder.length > 0) {
    parts.push(remainder.slice(0, 2));
  }

  if (remainder.length > 2) {
    parts.push(remainder.slice(2, 4));
  }

  if (remainder.length > 4) {
    parts.push(remainder.slice(4, 5));
  }

  return parts.join("-");
}

// Preserva a posição do cursor após inserir os hífens.
function getCursorPosition(
  formattedValue: string,
  characterCount: number,
): number {
  if (characterCount === 0) return 0;

  let currentCount = 0;

  for (let index = 0; index < formattedValue.length; index++) {
    if (/[A-Z0-9]/.test(formattedValue[index])) {
      currentCount++;
    }

    if (currentCount === characterCount) {
      return index + 1;
    }
  }

  return formattedValue.length;
}

export function MobileHeader({
  searchValue,
  onSearchChange,
  onSearch,
  products,
  loading,
  hasSearched,
}: MobileHeaderProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showResults =
    searchValue.trim().length > 0 && hasSearched;

  function handleSearchChange(value: string) {
    const input = searchInputRef.current;

    const cursorPosition =
      input?.selectionStart ?? value.length;

    const charactersBeforeCursor = value
      .slice(0, cursorPosition)
      .replace(/[^a-zA-Z0-9]/g, "").length;

    const formattedValue = formatSearchValue(value);

    onSearchChange(formattedValue);

    requestAnimationFrame(() => {
      if (!searchInputRef.current) return;

      const newCursorPosition = getCursorPosition(
        formattedValue,
        charactersBeforeCursor,
      );

      searchInputRef.current.setSelectionRange(
        newCursorPosition,
        newCursorPosition,
      );
    });
  }

  return (
    <header className="sticky top-0 z-40 flex flex-col gap-3 border-b border-blue-400/30 bg-gradient-to-r from-[#061936] to-[#084da7] px-4 py-3 lg:hidden">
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

      <div className="relative w-full">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void onSearch();
          }}
          className="flex h-11 w-full items-center gap-3 rounded-xl bg-[#edf1fa] px-4"
        >
          <button
            type="submit"
            aria-label="Pesquisar"
            className="flex shrink-0 items-center justify-center"
          >
            <Search
              size={20}
              className="text-[#475875]"
              aria-hidden="true"
            />
          </button>

          <input
            ref={searchInputRef}
            type="search"
            value={searchValue}
            onChange={(event) =>
              handleSearchChange(event.target.value)
            }
            placeholder="Buscar por SKU, endereço ou produto..."
            aria-label="Buscar por SKU, endereço ou produto"
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-sm text-[#10213f] outline-none placeholder:text-[#68768c]"
          />
        </form>

        {showResults && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#e3e9f2] bg-white shadow-xl">
            {loading ? (
              <p className="p-4 text-sm text-slate-500">
                Pesquisando produtos...
              </p>
            ) : products.length > 0 ? (
              <div className="max-h-72 overflow-y-auto">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="border-b border-[#e3e9f2] p-4 last:border-b-0"
                  >
                    <p className="break-all text-sm font-bold text-[#10213f]">
                      {product.sku}
                    </p>

                    <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                      <span>Endereço: {product.address}</span>
                      <span>Quantidade: {product.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-4 text-sm text-slate-500">
                Nenhum produto encontrado.
              </p>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
