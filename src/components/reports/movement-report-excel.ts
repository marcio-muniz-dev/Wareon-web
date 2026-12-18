
import ExcelJS from "exceljs";
import type { Movement } from "@/types/movement";

const XLSX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

interface MovementExcelRow {
  code: string;
  address: string;
  quantity: number | null;
  date: Date | null;
  time: number | null;
}

interface ConsolidatedMovement {
  code: string;
  address: string;
  addressTimestamp: number;
  latestTimestamp: number;
  latestDate: Date | null;
  quantitySnapshot: number | null;
  quantitySnapshotTimestamp: number;
  quantityFallback: number | null;
  quantityFallbackTimestamp: number;
}

function getLocalDateTime(value: string): Date | null {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function getExcelDate(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ),
  );
}

function getExcelTime(date: Date): number {
  const seconds =
    date.getHours() * 3600 +
    date.getMinutes() * 60 +
    date.getSeconds();

  return seconds / 86400;
}

function consolidateMovements(
  movements: Movement[],
): MovementExcelRow[] {
  const products = new Map<string, ConsolidatedMovement>();

  movements.forEach((movement) => {
    const code = movement.sku?.trim().toUpperCase();

    if (!code) {
      return;
    }

    const movementDate = getLocalDateTime(movement.createdAt);
    const timestamp = movementDate?.getTime() ?? 0;

    let product = products.get(code);

    if (!product) {
      product = {
        code,
        address: "—",
        addressTimestamp: -1,
        latestTimestamp: -1,
        latestDate: null,
        quantitySnapshot: null,
        quantitySnapshotTimestamp: -1,
        quantityFallback: null,
        quantityFallbackTimestamp: -1,
      };

      products.set(code, product);
    }

    const currentAddress =
      movement.type === "ADDRESS_CHANGE"
        ? movement.newAddress
        : movement.address;

    if (
      currentAddress &&
      timestamp >= product.addressTimestamp
    ) {
      product.address = currentAddress;
      product.addressTimestamp = timestamp;
    }

    if (timestamp >= product.latestTimestamp) {
      product.latestTimestamp = timestamp;
      product.latestDate = movementDate;
    }

    if (movement.type !== "ADDRESS_CHANGE") {
      if (
        typeof movement.newQuantity === "number" &&
        Number.isFinite(movement.newQuantity) &&
        timestamp >= product.quantitySnapshotTimestamp
      ) {
        product.quantitySnapshot = movement.newQuantity;
        product.quantitySnapshotTimestamp = timestamp;
      } else if (
        typeof movement.quantity === "number" &&
        Number.isFinite(movement.quantity) &&
        timestamp >= product.quantityFallbackTimestamp
      ) {
        product.quantityFallback = Math.abs(movement.quantity);
        product.quantityFallbackTimestamp = timestamp;
      }
    }
  });

  return Array.from(products.values())
    .sort((a, b) => b.latestTimestamp - a.latestTimestamp)
    .map((product) => {
      const date = product.latestDate;

      return {
        code: product.code,
        address: product.address,
        quantity:
          product.quantitySnapshot ??
          product.quantityFallback,
        date: date ? getExcelDate(date) : null,
        time: date ? getExcelTime(date) : null,
      };
    });
}

export async function generateMovementExcel(
  movements: Movement[],
): Promise<Blob> {
  if (!Array.isArray(movements)) {
    throw new Error("Lista de movimentações inválida.");
  }

  const rows = consolidateMovements(movements);

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Wareon";
  workbook.lastModifiedBy = "Wareon";
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet(
    "Movimentações",
    {
      views: [
        {
          state: "frozen",
          ySplit: 1,
          topLeftCell: "A2",
        },
      ],
    },
  );

  worksheet.properties.defaultRowHeight = 22;

  worksheet.columns = [
    {
      header: "Código",
      key: "code",
      width: 22,
    },
    {
      header: "Endereço",
      key: "address",
      width: 25,
    },
    {
      header: "Quantidade",
      key: "quantity",
      width: 16,
      style: {
        numFmt: "#,##0",
      },
    },
    {
      header: "Data",
      key: "date",
      width: 16,
      style: {
        numFmt: "dd/mm/yyyy",
      },
    },
    {
      header: "Hora",
      key: "time",
      width: 14,
      style: {
        numFmt: "hh:mm:ss",
      },
    },
  ];

  worksheet.addRows(rows);

  const header = worksheet.getRow(1);

  header.height = 30;

  header.eachCell((cell) => {
    cell.font = {
      name: "Arial",
      size: 11,
      bold: true,
      color: {
        argb: "FFFFFFFF",
      },
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: {
        argb: "FF1455A0",
      },
    };

    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
    };

    cell.border = {
      bottom: {
        style: "medium",
        color: {
          argb: "FF10213F",
        },
      },
    };
  });

  for (
    let rowNumber = 2;
    rowNumber <= worksheet.rowCount;
    rowNumber++
  ) {
    const row = worksheet.getRow(rowNumber);

    row.height = 24;

    row.eachCell((cell, columnNumber) => {
      cell.font = {
        name: "Arial",
        size: 10,
        color: {
          argb: "FF334155",
        },
      };

      cell.alignment = {
        vertical: "middle",
        horizontal:
          columnNumber >= 3 ? "center" : "left",
      };

      cell.border = {
        bottom: {
          style: "hair",
          color: {
            argb: "FFE2E8F0",
          },
        },
      };

      if (rowNumber % 2 === 0) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FFF4F8FD",
          },
        };
      }
    });
  }

  worksheet.autoFilter =
    `A1:E${Math.max(1, worksheet.rowCount)}`;

  worksheet.views = [
    {
      state: "frozen",
      ySplit: 1,
      topLeftCell: "A2",
      showGridLines: false,
    },
  ];

  const buffer = await workbook.xlsx.writeBuffer();

  return new Blob(
    [new Uint8Array(buffer)],
    {
      type: XLSX_MIME_TYPE,
    },
  );
}
