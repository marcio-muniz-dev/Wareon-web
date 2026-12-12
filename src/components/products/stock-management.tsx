"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  Boxes,
  CheckCircle2,
  Package,
  Search,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import type { Product } from "@/types/product";

interface StockManagementProps {
  products: Product[];
  searchResults: Product[];
  loading: boolean;
  searchLoading: boolean;
  error: string | null;
  searchError: string | null;
  searchProducts: (search: string) => Promise<Product[]>;
}

const ITEMS_PER_PAGE = 10;

function formatSearchValue(value: string): string {
  const uppercaseValue = value.toUpperCase();
  const normalized = uppercaseValue.replace(/[\s,-]/g, "");

  if (!normalized) return "";

  const sector = normalized.charAt(0);
  const remainder = normalized.slice(1);

  if (sector === "G" || sector === "J") {
    if (!/^\d{0,2}[ED]?$/.test(remainder)) {
      return uppercaseValue;
    }

    const hasEnding = /[ED]$/.test(remainder);
    const digits = hasEnding ? remainder.slice(0, -1) : remainder;
    const ending = hasEnding ? remainder.slice(-1) : "";

    return [sector, digits, ending].filter(Boolean).join("-");
  }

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

function getPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis", totalPages] as const;
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      "ellipsis",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ] as const;
  }

  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages,
  ] as const;
}

export function StockManagement({
  products,
  searchResults,
  loading,
  searchLoading,
  error,
  searchError,
  searchProducts,
}: StockManagementProps) {
  const [searchValue, setSearchValue] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const displayedProducts = hasSearched ? searchResults : products;

  const availableProducts = displayedProducts.filter(
    (product) => product.quantity > 0,
  ).length;

  const unavailableProducts = displayedProducts.filter(
    (product) => product.quantity === 0,
  ).length;

  const totalPages = Math.max(
    1,
    Math.ceil(displayedProducts.length / ITEMS_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

  const currentProducts = displayedProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);

  function handleSearchChange(value: string) {
    const input = searchInputRef.current;

    const cursorPosition = input?.selectionStart ?? value.length;

    const charactersBeforeCursor = value
      .slice(0, cursorPosition)
      .replace(/[^a-zA-Z0-9]/g, "").length;

    const formattedValue = formatSearchValue(value);

    setSearchValue(formattedValue);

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

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const search = searchValue.trim();

    setCurrentPage(1);

    if (!search) {
      setHasSearched(false);
      return;
    }

    await searchProducts(search);
    setHasSearched(true);
    setSearchValue("");
  }

  function handleClearSearch() {
    setSearchValue("");
    setHasSearched(false);
    setCurrentPage(1);
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#10213f] sm:text-3xl">
          Consulta de Estoque
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Consulte produtos, endereços e disponibilidade do estoque.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-[#e3e9f2] shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-slate-500">
                Total de produtos
              </p>

              <p className="mt-2 text-2xl font-bold text-[#10213f]">
                {displayedProducts.length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Package size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#e3e9f2] shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-slate-500">
                Produtos disponíveis
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-600">
                {availableProducts}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#e3e9f2] shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-slate-500">
                Produtos indisponíveis
              </p>

              <p className="mt-2 text-2xl font-bold text-red-600">
                {unavailableProducts}
              </p>
            </div>

            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <XCircle size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#e3e9f2] shadow-sm">
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg text-[#10213f]">
              Produtos em estoque
            </CardTitle>

            <p className="mt-1 text-sm text-slate-500">
              Consulte a quantidade e a disponibilidade dos produtos.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Boxes size={18} />
            {displayedProducts.length} produtos
          </div>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSearch}
            className="mb-5 flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <Input
                ref={searchInputRef}
                value={searchValue}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                placeholder="Buscar por SKU, endereço ou produto..."
                className="h-11 border-[#dce4f0] pl-10"
              />
            </div>

            <Button
              type="submit"
              disabled={searchLoading}
              className="h-11 bg-[#0969e8] px-6 hover:bg-[#0758c7]"
            >
              {searchLoading ? "Pesquisando..." : "Pesquisar"}
            </Button>

            {hasSearched && (
              <Button
                type="button"
                variant="outline"
                onClick={handleClearSearch}
                className="h-11"
              >
                Limpar
              </Button>
            )}
          </form>

          {(error && !hasSearched) || searchError ? (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {searchError || error}
            </p>
          ) : null}

          {loading || searchLoading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Carregando produtos...
            </div>
          ) : currentProducts.length === 0 ? (
            <div className="py-12 text-center">
              <Package
                size={36}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-semibold text-[#10213f]">
                {hasSearched
                  ? "Nenhum produto encontrado."
                  : "Nenhum produto cadastrado."}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {hasSearched
                  ? "Verifique o SKU ou endereço pesquisado."
                  : "Os produtos cadastrados aparecerão aqui."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead>SKU</TableHead>
                      <TableHead>ENDEREÇO</TableHead>
                      <TableHead>QUANTIDADE</TableHead>
                      <TableHead>STATUS</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {currentProducts.map((product) => {
                      const available = product.quantity > 0;

                      return (
                        <TableRow key={product._id}>
                          <TableCell className="font-semibold text-[#10213f]">
                            {product.sku}
                          </TableCell>

                          <TableCell>{product.address}</TableCell>

                          <TableCell className="font-medium">
                            {product.quantity}
                          </TableCell>

                          <TableCell>
                            <Badge
                              className={
                                available
                                  ? "border-transparent bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                                  : "border-transparent bg-red-100 text-red-700 hover:bg-red-100"
                              }
                            >
                              {available ? "Disponível" : "Indisponível"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 lg:hidden">
                {currentProducts.map((product) => {
                  const available = product.quantity > 0;

                  return (
                    <Card
                      key={product._id}
                      className="rounded-xl border-[#e3e9f2] shadow-sm transition-colors hover:border-blue-200"
                    >
                      <CardContent className="p-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              SKU
                            </p>

                            <p className="mt-1 break-all text-sm font-bold text-[#10213f]">
                              {product.sku}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Endereço
                            </p>

                            <p className="mt-1 text-sm font-semibold text-[#10213f]">
                              {product.address}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Quantidade
                            </p>

                            <p className="mt-1 text-sm font-semibold text-[#10213f]">
                              {product.quantity}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Disponibilidade
                            </p>

                            <div className="mt-1">
                              <Badge
                                className={
                                  available
                                    ? "border-transparent bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                                    : "border-transparent bg-red-100 text-red-700 hover:bg-red-100"
                                }
                              >
                                {available
                                  ? "Disponível"
                                  : "Indisponível"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-[#e3e9f2] pt-4 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Exibindo {startIndex + 1} a{" "}
                  {Math.min(
                    startIndex + ITEMS_PER_PAGE,
                    displayedProducts.length,
                  )}{" "}
                  de {displayedProducts.length} produtos
                </p>

                {totalPages > 1 && (
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          text="Anterior"
                          aria-disabled={safeCurrentPage === 1}
                          className={
                            safeCurrentPage === 1
                              ? "pointer-events-none opacity-40"
                              : ""
                          }
                          onClick={(event) => {
                            event.preventDefault();
                            setCurrentPage((page) =>
                              Math.max(1, page - 1),
                            );
                          }}
                        />
                      </PaginationItem>

                      {pageNumbers.map((page, index) => (
                        <PaginationItem key={`${page}-${index}`}>
                          {page === "ellipsis" ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              href="#"
                              isActive={page === safeCurrentPage}
                              aria-label={`Página ${page}`}
                              onClick={(event) => {
                                event.preventDefault();
                                setCurrentPage(page);
                              }}
                            >
                              {page}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          text="Próxima"
                          aria-disabled={safeCurrentPage === totalPages}
                          className={
                            safeCurrentPage === totalPages
                              ? "pointer-events-none opacity-40"
                              : ""
                          }
                          onClick={(event) => {
                            event.preventDefault();
                            setCurrentPage((page) =>
                              Math.min(totalPages, page + 1),
                            );
                          }}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}