"use client";

import { Pencil, Trash2, Package } from "lucide-react";

import type { Product } from "@/types/product";

interface ProductListProps {
  products: Product[];
  loading: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductList({
  products,
  loading,
  onEdit,
  onDelete,
}: ProductListProps) {
  return (
    <section className="rounded-2xl border border-[#e3e9f2] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#10213f]">
            Produtos cadastrados
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consulte e gerencie os produtos do estoque.
          </p>
        </div>

        <span className="rounded-full bg-[#e8efff] px-3 py-1 text-sm font-semibold text-[#0646a3]">
          {products.length} {products.length === 1 ? "produto" : "produtos"}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm font-medium text-slate-500">
            Carregando produtos...
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Package
            size={42}
            className="mb-3 text-slate-300"
            aria-hidden="true"
          />

          <h3 className="text-base font-semibold text-[#10213f]">
            Nenhum produto cadastrado
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Os produtos cadastrados aparecerão nesta lista.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <article
              key={product._id}
              className="flex flex-col gap-4 rounded-xl border border-[#e3e9f2] p-4 transition-colors hover:border-blue-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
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
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#e3e9f2] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  aria-label={`Editar produto ${product.sku}`}
                  title="Editar produto"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#0969e8] transition hover:bg-blue-100"
                >
                  <Pencil size={17} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  aria-label={`Excluir produto ${product.sku}`}
                  title="Excluir produto"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}