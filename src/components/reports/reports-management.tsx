
"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { eachDayOfInterval, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { DateRange } from "react-day-picker";

import { ReportDateRange } from "./ReportDateRange";
import { MovementChart } from "@/components/dashboard/movement-chart";
import { MovementReportDownloadButton } from "./movement-report-download-button";
import { getMovements } from "@/services/movementService";
import type { Movement } from "@/types/movement";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { MovementReportExcelDownloadButton } from "./movement-report-excel-download-button";

type ChartView = "quantity" | "address";

export function ReportsManagement() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartView, setChartView] = useState<ChartView>("quantity");

  function handleDateRangeChange(range: DateRange | undefined) {
    setDateRange(range);
    setMovements([]);
    setError(null);
    setLoading(Boolean(range?.from && range.to));
  }

  useEffect(() => {
    const startDate = dateRange?.from;
    const endDate = dateRange?.to;

    if (!startDate || !endDate) {
      return;
    }

    let cancelled = false;

    getMovements({
      startDate,
      endDate,
    })
      .then((data) => {
        if (!cancelled) {
          setMovements(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMovements([]);
          setError(
            "Não foi possível carregar as movimentações. Verifique a conexão com a API.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dateRange?.from, dateRange?.to]);

  const chartData = (() => {
    if (!dateRange?.from || !dateRange.to) {
      return null;
    }

    const days = eachDayOfInterval({
      start: dateRange.from,
      end: dateRange.to,
    });

    const totalsByDay = new Map<
      string,
      {
        entries: number;
        exits: number;
        addressChanges: number;
      }
    >();

    days.forEach((day) => {
      totalsByDay.set(format(day, "yyyy-MM-dd"), {
        entries: 0,
        exits: 0,
        addressChanges: 0,
      });
    });

    movements.forEach((movement) => {
      const dayKey = format(
        new Date(movement.createdAt),
        "yyyy-MM-dd",
      );

      const totals = totalsByDay.get(dayKey);

      if (!totals) {
        return;
      }

      switch (movement.type) {
        case "ENTRY":
          totals.entries += movement.quantity ?? 0;
          break;

        case "EXIT":
          totals.exits += movement.quantity ?? 0;
          break;

        case "ADDRESS_CHANGE":
          totals.addressChanges += 1;
          break;
      }
    });

    return {
      labels: days.map((day) => format(day, "dd/MM")),

      quantitySeries: [
        {
          name: "Entradas",
          color: "#16a34a",
          values: days.map(
            (day) =>
              totalsByDay.get(format(day, "yyyy-MM-dd"))?.entries ?? 0,
          ),
        },
        {
          name: "Saídas",
          color: "#dc2626",
          values: days.map(
            (day) =>
              totalsByDay.get(format(day, "yyyy-MM-dd"))?.exits ?? 0,
          ),
        },
      ],

      addressSeries: [
        {
          name: "Alterações de endereço",
          color: "#0969e8",
          values: days.map(
            (day) =>
              totalsByDay.get(format(day, "yyyy-MM-dd"))
                ?.addressChanges ?? 0,
          ),
        },
      ],
    };
  })();

  function getMovementBadge(movement: Movement) {
    switch (movement.type) {
      case "ENTRY":
        return (
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-emerald-700"
          >
            Entrada
          </Badge>
        );

      case "EXIT":
        return (
          <Badge
            variant="outline"
            className="border-red-200 bg-red-50 text-red-700"
          >
            Saída
          </Badge>
        );

      case "ADDRESS_CHANGE":
        return (
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50 text-blue-700"
          >
            Alteração de endereço
          </Badge>
        );
    }
  }

  function getMovementDescription(movement: Movement) {
    switch (movement.type) {
      case "ENTRY":
        return `Entrada de ${movement.quantity} unidades. Estoque: ${movement.previousQuantity} → ${movement.newQuantity}. Endereço: ${movement.address}`;

      case "EXIT":
        return `Saída de ${movement.quantity} unidades. Estoque: ${movement.previousQuantity} → ${movement.newQuantity}. Endereço: ${movement.address}`;

      case "ADDRESS_CHANGE":
        return `Endereço alterado de ${movement.previousAddress} para ${movement.newAddress}.`;
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#10213f]">
          Relatórios
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Consulte as movimentações e gere relatórios por período.
        </p>
      </header>

      <Card className="rounded-2xl border border-[#e3e9f2] bg-white shadow-sm">
        <CardHeader className="px-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8efff]">
              <FileText
                size={23}
                className="text-[#0969e8]"
              />
            </div>

            <div>
              <CardTitle className="text-lg font-bold text-[#10213f]">
                Relatório de movimentações
              </CardTitle>

              <p className="mt-1 text-sm text-slate-500">
                Selecione o período para consultar as movimentações
                registradas no estoque.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="max-w-xl">
            <ReportDateRange
              value={dateRange}
              onChange={handleDateRangeChange}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border border-[#e3e9f2] bg-white shadow-sm">
        <CardHeader className="px-5 sm:px-6">
          <CardTitle className="text-base font-bold text-[#10213f]">
            Conteúdo do relatório
          </CardTitle>
        </CardHeader>

        <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
          {!dateRange?.from || !dateRange?.to ? (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#dce4f0] bg-[#f8faff] px-4 py-8 text-center">
              <FileText size={32} className="text-slate-400" />

              <p className="mt-3 text-sm font-semibold text-[#10213f]">
                Nenhum período selecionado
              </p>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                Selecione uma data ou um intervalo de datas para começar.
              </p>
            </div>
          ) : loading ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl bg-[#f8faff]">
              <p className="text-sm text-slate-500">
                Carregando movimentações...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl bg-red-50 px-4 text-center">
              <p className="text-sm text-red-600">
                {error}
              </p>
            </div>
          ) : movements.length === 0 ? (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#dce4f0] bg-[#f8faff] px-4 py-8 text-center">
              <FileText size={32} className="text-slate-400" />

              <p className="mt-3 text-sm font-semibold text-[#10213f]">
                Nenhuma movimentação encontrada
              </p>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                Não existem movimentações registradas no período selecionado.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-[#10213f]">
                  {movements.length} movimentação(ões) encontrada(s)
                </p>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <p className="text-xs text-slate-500">
                    {format(dateRange.from, "dd/MM/yyyy")} até{" "}
                    {format(dateRange.to, "dd/MM/yyyy")}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <MovementReportDownloadButton
                      movements={movements}
                      startDate={dateRange.from}
                      endDate={dateRange.to}
                    />

                    <MovementReportExcelDownloadButton
                      movements={movements}
                      startDate={dateRange.from}
                      endDate={dateRange.to}
                    />
                  </div>
                </div>
              </div>

              {chartData && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#10213f]">
                      Gráfico de movimentações
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          chartView === "quantity"
                            ? "default"
                            : "outline"
                        }
                        aria-pressed={chartView === "quantity"}
                        onClick={() => setChartView("quantity")}
                      >
                        Quantidade
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant={
                          chartView === "address"
                            ? "default"
                            : "outline"
                        }
                        aria-pressed={chartView === "address"}
                        onClick={() => setChartView("address")}
                      >
                        Endereços
                      </Button>
                    </div>
                  </div>

                  <MovementChart
                    title={
                      chartView === "quantity"
                        ? "Movimentação de Estoque"
                        : "Alterações de Endereço"
                    }
                    labels={chartData.labels}
                    series={
                      chartView === "quantity"
                        ? chartData.quantitySeries
                        : chartData.addressSeries
                    }
                    showPeriodSelector={false}
                  />
                </div>
              )}

              <Table className="min-w-[750px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Data e horário</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {movements.map((movement) => (
                    <TableRow key={movement._id}>
                      <TableCell className="font-semibold text-[#10213f]">
                        {movement.sku}
                      </TableCell>

                      <TableCell>
                        {getMovementBadge(movement)}
                      </TableCell>

                      <TableCell className="min-w-[280px] whitespace-normal text-slate-600">
                        {getMovementDescription(movement)}
                      </TableCell>

                      <TableCell className="text-xs text-slate-500">
                        {format(
                          new Date(movement.createdAt),
                          "dd/MM/yyyy 'às' HH:mm",
                          { locale: ptBR },
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
