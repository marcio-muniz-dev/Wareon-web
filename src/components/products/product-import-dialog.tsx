
"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { readSheet } from "read-excel-file/browser";
import {
  CheckCircle2,
  FileSpreadsheet,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  confirmProductImport,
  previewProductImport,
} from "@/services/product-import-service";

import type {
  ImportProductRow,
  ImportPreview,
  ImportPreviewStatus,
  ImportResponse,
} from "@/services/product-import-service";

interface ProductImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImported: () => Promise<void> | void;
}

function normalizeHeader(value: unknown): string {
  if (typeof value !== "string") return "";

  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function readText(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return "";
}

function readQuantity(value: unknown): number {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 0
      ? value
      : Number.NaN;
  }

  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number(value.trim());
  }

  return Number.NaN;
}

async function readExcelFile(file: File): Promise<ImportProductRow[]> {
  const rows = await readSheet(file);

  if (!rows.length) {
    throw new Error("A planilha está vazia.");
  }

  const columns = {
    sku: -1,
    address: -1,
    quantity: -1,
  };

  rows[0]?.forEach((header, index) => {
    const normalizedHeader = normalizeHeader(header);

    if (normalizedHeader === "sku") {
      columns.sku = index;
    }

    if (normalizedHeader === "endereco") {
      columns.address = index;
    }

    if (normalizedHeader === "quantidade") {
      columns.quantity = index;
    }
  });

  if (
    columns.sku === -1 ||
    columns.address === -1 ||
    columns.quantity === -1
  ) {
    throw new Error(
      "A planilha precisa conter as colunas SKU, Endereço e Quantidade.",
    );
  }

  const products: ImportProductRow[] = [];

  rows.slice(1).forEach((row, index) => {
    const sku = readText(row[columns.sku]);
    const address = readText(row[columns.address]);
    const quantity = readQuantity(row[columns.quantity]);

    if (!sku && !address && Number.isNaN(quantity)) {
      return;
    }

    products.push({
      rowNumber: index + 2,
      sku,
      address,
      quantity,
    });
  });

  if (products.length === 0) {
    throw new Error("A planilha não contém produtos para importar.");
  }

  return products;
}

function getStatusLabel(status: ImportPreviewStatus) {
  const labels: Record<ImportPreviewStatus, string> = {
    new: "Novo",
    updated: "Atualização",
    invalid: "Inválido",
    duplicate: "Duplicado",
  };

  return labels[status];
}

function getStatusVariant(
  status: ImportPreviewStatus,
): "default" | "secondary" | "destructive" | "outline" {
  const variants: Record<
    ImportPreviewStatus,
    "default" | "secondary" | "destructive" | "outline"
  > = {
    new: "default",
    updated: "secondary",
    invalid: "destructive",
    duplicate: "outline",
  };

  return variants[status];
}

function SummaryCard({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  variant?: "default" | "success" | "danger";
}) {
  const valueColor = {
    default: "text-foreground",
    success: "text-emerald-600",
    danger: "text-red-600",
  };

  return (
    <Card size="sm">
      <CardContent className="space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-2xl font-bold tabular-nums ${valueColor[variant]}`}>
          {value.toLocaleString("pt-BR")}
        </p>
      </CardContent>
    </Card>
  );
}

export function ProductImportDialog({
  open,
  onClose,
  onImported,
}: ProductImportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<ImportProductRow[]>([]);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [importResult, setImportResult] =
    useState<ImportResponse | null>(null);

  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    if (loading || confirming) return;

    setProducts([]);
    setPreview(null);
    setImportResult(null);
    setFileName("");
    setError(null);

    onClose();
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    setProducts([]);
    setPreview(null);
    setImportResult(null);
    setFileName("");
    setError(null);

    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setError("Selecione um arquivo Excel com extensão .xlsx.");
      input.value = "";
      return;
    }

    try {
      setLoading(true);

      const rows = await readExcelFile(file);
      const result = await previewProductImport(rows);

      setProducts(rows);
      setPreview(result);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível ler a planilha.",
      );
    } finally {
      setLoading(false);
      input.value = "";
    }
  }

  async function handleConfirmImport() {
    if (!preview || confirming || !products.length) return;

    try {
      setConfirming(true);
      setError(null);

      const result = await confirmProductImport(products);

      setImportResult(result);
    } catch {
      setError("Não foi possível concluir a importação.");
      return;
    } finally {
      setConfirming(false);
    }

    try {
      await onImported();
    } catch {
      setError(
        "Importação concluída, mas não foi possível atualizar a lista de produtos.",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileSpreadsheet className="size-5 text-primary" />
            Importar Dados
          </DialogTitle>

          <DialogDescription>
            Importe seu estoque utilizando uma planilha Excel.
            Confira a prévia antes de confirmar as alterações.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/30 p-5 sm:p-7">
            <div className="flex flex-col items-center gap-3 text-center">
              <FileSpreadsheet className="size-10 text-primary" />

              <div className="space-y-1">
                <p className="font-semibold">
                  Selecione sua planilha Excel
                </p>

                <p className="text-sm text-muted-foreground">
                  Arquivo permitido: .xlsx
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={loading || confirming}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-4" />
                Escolher arquivo
              </Button>

              <Input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileChange}
                disabled={loading || confirming}
                className="sr-only"
                aria-label="Selecionar planilha Excel"
              />

              {fileName && (
                <p className="max-w-full break-all text-sm font-medium text-primary">
                  {fileName}
                </p>
              )}
            </div>
          </div>

          {loading && (
            <p className="text-center text-sm text-muted-foreground">
              Lendo planilha e preparando a prévia...
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          {preview && (
            <section className="space-y-4">
              <div>
                <h3 className="font-semibold">
                  Prévia da importação
                </h3>

                <p className="text-sm text-muted-foreground">
                  {preview.summary.total} registros encontrados na planilha.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <SummaryCard
                  label="Novos produtos"
                  value={preview.summary.new}
                  variant="success"
                />

                <SummaryCard
                  label="Atualizações"
                  value={preview.summary.updated}
                />

                <SummaryCard
                  label="Inválidos"
                  value={preview.summary.invalid}
                  variant="danger"
                />

                <SummaryCard
                  label="Duplicados"
                  value={preview.summary.duplicate}
                  variant="danger"
                />
              </div>

              <div className="max-h-72 overflow-auto rounded-lg border">
                <Table>
                  <TableHeader className="sticky top-0 bg-muted">
                    <TableRow>
                      <TableHead>Linha</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Endereço</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Situação</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {preview.results.map((row) => (
                      <TableRow key={row.rowNumber}>
                        <TableCell>{row.rowNumber}</TableCell>
                        <TableCell>{row.sku ?? "—"}</TableCell>
                        <TableCell>{row.address ?? "—"}</TableCell>
                        <TableCell>{row.quantity ?? "—"}</TableCell>

                        <TableCell>
                          <div className="flex min-w-24 flex-col items-start gap-1">
                            <Badge variant={getStatusVariant(row.status)}>
                              {getStatusLabel(row.status)}
                            </Badge>

                            {row.message && (
                              <span className="max-w-48 whitespace-normal text-xs text-muted-foreground">
                                {row.message}
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {!importResult && (
                <p className="text-sm text-muted-foreground">
                  Registros inválidos e duplicados serão ignorados.
                  Os demais serão criados ou atualizados conforme necessário.
                </p>
              )}
            </section>
          )}

          {importResult && (
            <Card className="border-emerald-200 bg-emerald-50/50">
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 font-semibold text-emerald-700">
                  <CheckCircle2 className="size-5" />
                  Processamento concluído
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <p>Criados: {importResult.summary.created}</p>
                  <p>Atualizados: {importResult.summary.updated}</p>
                  <p>Inválidos: {importResult.summary.invalid}</p>
                  <p>Duplicados: {importResult.summary.duplicate}</p>
                  <p>Falhas: {importResult.summary.failed}</p>
                </div>

                {importResult.results.some(
                  (row) =>
                    row.status === "failed" ||
                    row.status === "invalid" ||
                    row.status === "duplicate",
                ) && (
                  <div className="max-h-36 space-y-2 overflow-y-auto border-t pt-3">
                    {importResult.results
                      .filter(
                        (row) =>
                          row.status === "failed" ||
                          row.status === "invalid" ||
                          row.status === "duplicate",
                      )
                      .map((row) => (
                        <p
                          key={row.rowNumber}
                          className="text-xs text-muted-foreground"
                        >
                          Linha {row.rowNumber} —{" "}
                          {row.sku ?? "SKU não identificado"}:{" "}
                          {row.message ?? row.status}
                        </p>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={loading || confirming}
          >
            Fechar
          </Button>

          {preview && !importResult && (
            <Button
              type="button"
              onClick={handleConfirmImport}
              disabled={
                loading ||
                confirming ||
                preview.summary.new + preview.summary.updated === 0
              }
            >
              {confirming ? "Importando..." : "Confirmar importação"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
