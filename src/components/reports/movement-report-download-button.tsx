
"use client";

import { useRef, useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { format, isValid } from "date-fns";

import { Button } from "@/components/ui/button";
import type { Movement } from "@/types/movement";

interface MovementReportDownloadButtonProps {
  movements: Movement[];
  startDate: Date;
  endDate: Date;
  disabled?: boolean;
}

export function MovementReportDownloadButton({
  movements,
  startDate,
  endDate,
  disabled = false,
}: MovementReportDownloadButtonProps) {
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
      setError("Selecione um período válido para gerar o relatório.");
      return;
    }

    generationLock.current = true;
    setIsGenerating(true);
    setError(null);

    try {
      const [{ pdf }, { MovementReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./movement-report-pdf"),
      ]);

      const pdfDocument = (
        <MovementReportPDF
          movements={movements}
          startDate={startDate}
          endDate={endDate}
        />
      );

      const blob = await pdf(pdfDocument).toBlob();

      if (blob.size === 0) {
        throw new Error("O arquivo PDF foi gerado vazio.");
      }

      const url = URL.createObjectURL(blob);

      const fileName = [
        "wareon-relatorio-movimentacoes",
        format(startDate, "yyyy-MM-dd"),
        format(endDate, "yyyy-MM-dd"),
      ].join("-") + ".pdf";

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
      console.error("Erro ao gerar relatório PDF:", downloadError);

      setError(
        "Não foi possível gerar o PDF. Tente novamente.",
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
        className="gap-2 border-[#0969e8] text-[#0969e8] hover:bg-[#e8efff] hover:text-[#0969e8]"
      >
        {isGenerating ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileDown className="size-4" />
        )}

        {isGenerating ? "Gerando PDF..." : "Baixar PDF"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
