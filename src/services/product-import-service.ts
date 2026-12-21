
import api from "./api";

export interface ImportProductRow {
  rowNumber: number;
  sku: string;
  address: string;
  quantity: number;
}

export type ImportPreviewStatus =
  | "new"
  | "updated"
  | "invalid"
  | "duplicate";

export type ImportResultStatus =
  | "created"
  | "updated"
  | "invalid"
  | "duplicate"
  | "failed";

export interface ImportPreviewRow {
  rowNumber: number;
  sku: string | null;
  address: string | null;
  quantity: number | null;
  original: {
    sku: unknown;
    address: unknown;
    quantity: unknown;
  };
  status: ImportPreviewStatus;
  message?: string;
}

export interface ImportPreview {
  summary: {
    total: number;
    new: number;
    updated: number;
    invalid: number;
    duplicate: number;
  };
  results: ImportPreviewRow[];
}

export interface ImportResult {
  rowNumber: number;
  sku: string | null;
  status: ImportResultStatus;
  message?: string;
}

export interface ImportResponse {
  message: string;
  summary: {
    total: number;
    created: number;
    updated: number;
    invalid: number;
    duplicate: number;
    failed: number;
  };
  results: ImportResult[];
}

export async function previewProductImport(
  products: ImportProductRow[],
): Promise<ImportPreview> {
  const response = await api.post<ImportPreview>(
    "/products/import/preview",
    { products },
  );

  return response.data;
}

export async function confirmProductImport(
  products: ImportProductRow[],
): Promise<ImportResponse> {
  const response = await api.post<ImportResponse>(
    "/products/import/confirm",
    {
      confirmed: true,
      products,
    },
  );

  return response.data;
}
