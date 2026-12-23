
"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductForm } from "./product-form";
import { ProductList } from "./product-list";

import type {
  Product,
  CreateProductData,
} from "@/types/product";

interface ProductManagementProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  addProduct: (data: CreateProductData) => Promise<Product>;
  editProduct: (
    id: string,
    data: CreateProductData,
  ) => Promise<Product>;
  removeProduct: (id: string) => Promise<void>;
}

export function ProductManagement({
  products,
  loading,
  error,
  addProduct,
  editProduct,
  removeProduct,
}: ProductManagementProps) {
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [deletingProduct, setDeletingProduct] =
    useState<Product | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);
  const [actionError, setActionError] =
    useState<string | null>(null);

  const exportLock = useRef(false);

  async function handleSubmit(data: CreateProductData) {
    try {
      setIsSubmitting(true);
      setSuccessMessage(null);
      setActionError(null);

      if (editingProduct) {
        await editProduct(editingProduct._id, data);
        setSuccessMessage("Produto atualizado com sucesso!");
        setEditingProduct(null);
      } else {
        await addProduct(data);
        setSuccessMessage("Produto cadastrado com sucesso!");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleExport() {
    if (exportLock.current || loading || products.length === 0) {
      return;
    }

    exportLock.current = true;
    setIsExporting(true);
    setSuccessMessage(null);
    setActionError(null);

    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();

      workbook.creator = "Wareon";
      workbook.lastModifiedBy = "Wareon";
      workbook.created = new Date();
      workbook.modified = new Date();

      const worksheet = workbook.addWorksheet("Produtos", {
        views: [
          {
            state: "frozen",
            ySplit: 1,
            topLeftCell: "A2",
          },
        ],
      });

      worksheet.properties.defaultRowHeight = 22;

      worksheet.columns = [
        {
          header: "SKU",
          key: "sku",
          width: 24,
        },
        {
          header: "Endereço",
          key: "address",
          width: 22,
        },
        {
          header: "Quantidade",
          key: "quantity",
          width: 18,
          style: {
            numFmt: "#,##0",
          },
        },
      ];

      worksheet.addRows(
        products.map((product) => ({
          sku: product.sku,
          address: product.address,
          quantity: product.quantity,
        })),
      );

      worksheet.getRow(1).height = 28;
      worksheet.getRow(1).font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
        size: 11,
      };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF0969E8" },
      };
      worksheet.getRow(1).alignment = {
        vertical: "middle",
        horizontal: "center",
      };

      worksheet.getColumn(3).alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      worksheet.autoFilter = {
        from: "A1",
        to: "C1",
      };

      worksheet.views = [
        {
          state: "frozen",
          ySplit: 1,
          showGridLines: false,
        },
      ];

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob(
        [new Uint8Array(buffer)],
        {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      );

      if (blob.size === 0) {
        throw new Error("A planilha foi gerada vazia.");
      }

      const now = new Date();
      const date = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");

      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = url;
      link.download = `wareon-produtos-${date}.xlsx`;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setSuccessMessage(
        `Planilha com ${products.length} produto(s) exportada com sucesso!`,
      );
    } catch (exportError) {
      console.error("Erro ao exportar produtos:", exportError);
      setActionError(
        "Não foi possível exportar os produtos. Tente novamente.",
      );
    } finally {
      exportLock.current = false;
      setIsExporting(false);
    }
  }

  async function handleDelete() {
    if (!deletingProduct) return;

    try {
      setIsSubmitting(true);
      setSuccessMessage(null);
      setActionError(null);

      await removeProduct(deletingProduct._id);

      setSuccessMessage("Produto excluído com sucesso!");
      setDeletingProduct(null);

      if (editingProduct?._id === deletingProduct._id) {
        setEditingProduct(null);
      }
    } catch {
      setActionError("Não foi possível excluir o produto.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancelEdit() {
    setEditingProduct(null);
    setActionError(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#10213f]">
            Gerenciamento de Produtos
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Cadastre, consulte, edite e exclua produtos do estoque.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={loading || products.length === 0 || isExporting}
          onClick={handleExport}
          aria-busy={isExporting}
          className="w-full gap-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700 sm:w-auto"
        >
          {isExporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="size-4" />
          )}

          {isExporting ? "Exportando..." : "Exportar Excel"}
        </Button>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {(actionError || error) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
        >
          {actionError || error}
        </div>
      )}

      <ProductForm
        key={editingProduct?._id ?? "new-product"}
        initialValues={
          editingProduct
            ? {
                sku: editingProduct.sku,
                address: editingProduct.address,
                quantity: editingProduct.quantity,
              }
            : undefined
        }
        title={
          editingProduct
            ? "Editar produto"
            : "Cadastrar produto"
        }
        submitLabel={
          editingProduct
            ? "Salvar alterações"
            : "Cadastrar produto"
        }
        isSubmitting={isSubmitting}
        requireConfirmation={!editingProduct}
        onSubmit={handleSubmit}
        onCancel={editingProduct ? handleCancelEdit : undefined}
      />

      <ProductList
        products={products}
        loading={loading}
        onEdit={(product) => {
          setEditingProduct(product);
          setSuccessMessage(null);
          setActionError(null);
          setDeletingProduct(null);
        }}
        onDelete={(product) => {
          setDeletingProduct(product);
          setSuccessMessage(null);
          setActionError(null);
        }}
      />

      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061936]/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setDeletingProduct(null);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="delete-product-title"
              className="text-lg font-bold text-[#10213f]"
            >
              Confirmar exclusão
            </h2>

            <div
              id="delete-product-description"
              className="mt-4 space-y-3"
            >
              <p className="text-sm text-slate-600">
                Deseja realmente excluir este produto?
              </p>

              <div className="rounded-xl border border-[#e3e9f2] bg-[#f8faff] p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-500">
                      SKU
                    </span>

                    <strong className="break-all text-sm text-[#10213f]">
                      {deletingProduct.sku}
                    </strong>
                  </div>

                  <div className="h-px bg-[#e3e9f2]" />

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-500">
                      Endereço
                    </span>

                    <strong className="text-sm text-[#10213f]">
                      {deletingProduct.address}
                    </strong>
                  </div>

                  <div className="h-px bg-[#e3e9f2]" />

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-500">
                      Quantidade
                    </span>

                    <strong className="text-sm text-[#10213f]">
                      {deletingProduct.quantity}
                    </strong>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                Essa ação não poderá ser desfeita.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setDeletingProduct(null)}
                className="h-10 rounded-lg border border-[#dce4ef] px-4 text-sm font-semibold text-[#10213f] transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDelete}
                className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Excluindo..." : "Excluir produto"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
