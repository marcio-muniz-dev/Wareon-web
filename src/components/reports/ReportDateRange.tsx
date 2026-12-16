
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ReportDateRangeProps {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}

export function ReportDateRange({
  value,
  onChange,
}: ReportDateRangeProps) {
  const [open, setOpen] = useState(false);

  const periodLabel = value?.from
    ? value.to
      ? `${format(value.from, "dd/MM/yyyy")} até ${format(value.to, "dd/MM/yyyy")}`
      : `${format(value.from, "dd/MM/yyyy")} — selecione a data final`
    : "Selecionar período";

  function handleSelect(range: DateRange | undefined) {
    onChange(range);

    if (range?.from && range.to) {
      setOpen(false);
    }
  }

  return (
    <div className="w-full space-y-2">
      <p className="text-sm font-semibold text-[#10213f]">
        Período do relatório
      </p>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="h-11 w-full justify-start gap-3 border-[#dce4f0] bg-white px-3 text-left font-normal text-[#10213f] hover:bg-slate-50"
            />
          }
        >
          <CalendarDays size={18} className="shrink-0 text-[#0969e8]" />
          <span className={!value?.from ? "text-slate-400" : ""}>
            {periodLabel}
          </span>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          side="bottom"
          className="w-auto max-w-[calc(100vw-2rem)] p-2"
        >
          <Calendar
            mode="range"
            selected={value}
            onSelect={handleSelect}
            locale={ptBR}
            weekStartsOn={1}
            captionLayout="dropdown"
            resetOnSelect
          />
        </PopoverContent>
      </Popover>

      <p className="text-xs text-slate-500">
        Selecione a data inicial e a data final das movimentações.
      </p>
    </div>
  );
}
