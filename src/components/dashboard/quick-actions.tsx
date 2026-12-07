
import {
  ArrowDownToLine,
  FileText,
  Plus,
  Search,
  Zap,
} from "lucide-react";

export function QuickActions() {
  const actions = [
    {
      label: "Cadastrar Produto",
      icon: Plus,
      primary: true,
    },
    {
      label: "Consultar Estoque",
      icon: Search,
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

          return (
            <div
              key={action.label}
              className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold ${
                action.primary
                  ? "bg-[#0969e8] text-white"
                  : "bg-[#e8efff] text-[#0646a3]"
              }`}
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
