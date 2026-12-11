
"use client";

import {
  ArrowDownToLine,
  FileText,
  Plus,
  Search,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onCreateProduct: () => void;
  onViewStock: () => void;
}

export function QuickActions({
  onCreateProduct,
  onViewStock,
}: QuickActionsProps) {
  const actions = [
    {
      label: "Cadastrar Produto",
      icon: Plus,
      primary: true,
      onClick: onCreateProduct,
    },
    {
      label: "Consultar Estoque",
      icon: Search,
      onClick: onViewStock,
    },
    {
      label: "Gerar Relatório",
      icon: FileText,
    },
    {
      label: "Exportar Dados",
      icon: ArrowDownToLine,
    },
  ];

  return (
    <section className="rounded-2xl border border-[#e3e9f2] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <Zap
          size={23}
          className="text-[#0969e8]"
          fill="#0969e8"
          aria-hidden="true"
        />

        <h2 className="text-lg font-bold text-[#10213f]">
          Ações Rápidas
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:flex lg:flex-wrap">
        {actions.map((action) => {
          const Icon = action.icon;

          const className = `flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold ${
            action.primary
              ? "bg-[#0969e8] text-white hover:bg-[#0758c7]"
              : "bg-[#e8efff] text-[#0646a3] hover:bg-[#dce7ff]"
          }`;

          return action.onClick ? (
            <Button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className={className}
            >
              <Icon size={21} aria-hidden="true" />
              {action.label}
            </Button>
          ) : (
            <div
              key={action.label}
              className={className}
            >
              <Icon size={21} aria-hidden="true" />
              {action.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}
