
"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { format, isValid } from "date-fns";

import { Button } from "@/components/ui/button";
import type { Movement } from "@/types/movement";

interface MovementReportExcelDownloadButtonProps {
  movements: Movement[];
  startDate: Date;
  endDate: Date;
  disabled?: boolean;
}

export function MovementReportExcelDownloadButton({
  movements,
  startDate,
  endDate,
  disabled = false,
}: MovementReportExcelDownloadButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generationLock = useRef(false);

  async function handleDownload() {
    if (generationLock.current || disabled) {
      return;
    }

    if (
      !isValid(startDate) ||
      !isValid(endDate) ||
      startDate > endDate
    ) {
      setError("Selecione um período válido para gerar a planilha.");
      return;
    }

    generationLock.current = true;
    setIsGenerating(true);
    setError(null);

    try {
      const { generateMovementExcel } = await import(
        "./movement-report-excel"
      );

      const blob = await generateMovementExcel(movements);

      if (blob.size === 0) {
        throw new Error("A planilha foi gerada vazia.");
      }

      const url = URL.createObjectURL(blob);

      const fileName = [
        "wareon-relatorio-movimentacoes",
        format(startDate, "yyyy-MM-dd"),
        format(endDate, "yyyy-MM-dd"),
      ].join("-") + ".xlsx";

      const link = window.document.createElement("a");

      link.href = url;
      link.download = fileName;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (downloadError) {
      console.error("Erro ao gerar planilha Excel:", downloadError);

      setError(
        "Não foi possível gerar a planilha. Tente novamente.",
      );
    } finally {
      generationLock.current = false;
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isGenerating}
        onClick={handleDownload}
        aria-busy={isGenerating}
        className="gap-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700"
      >
        {isGenerating ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileSpreadsheet className="size-4" />
        )}

        {isGenerating ? "Gerando Excel..." : "Baixar Excel"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
