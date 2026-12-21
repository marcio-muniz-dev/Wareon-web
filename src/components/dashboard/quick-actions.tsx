
"use client";

import { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Upload,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onCreateProduct: () => void;
  onViewStock: () => void;
  onGenerateReport: () => void;
  onImportData?: () => void;
}

export function QuickActions({
  onCreateProduct,
  onViewStock,
  onGenerateReport,
  onImportData,
}: QuickActionsProps) {
  const [activeAction, setActiveAction] = useState("Cadastrar Produto");

  const actions = [
    {
      label: "Cadastrar Produto",
      icon: Plus,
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
      onClick: onGenerateReport,
    },
    {
      label: "Importar Dados",
      icon: Upload,
      onClick: onImportData,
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
          const isActive = activeAction === action.label;

          return (
            <Button
              key={action.label}
              type="button"
              onClick={() => {
                setActiveAction(action.label);
                action.onClick?.();
              }}
              className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-[#0969e8] text-white hover:bg-[#0758c7]"
                  : "bg-[#e8efff] text-[#0646a3] hover:bg-[#dce7ff]"
              }`}
            >
              <Icon size={21} aria-hidden="true" />
              {action.label}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
