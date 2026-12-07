
import { useId } from "react";
import { BarChart3 } from "lucide-react";

export function MovementChart() {
  const chartId = useId();
  const gradientId = `chartFill-${chartId.replace(/:/g, "")}`;

  const chartPoints: [number, number][] = [
    [60, 145],
    [150, 105],
    [240, 80],
    [330, 112],
    [420, 77],
    [510, 112],
    [600, 78],
  ];

  const linePoints = chartPoints
    .map(([x, y]) => `${x},${y}`)
    .join(" ");

  const days = ["Ter", "Qua", "Qui", "Sex", "Sáb", "Dom", "Seg"];
  const axisLabels = ["1.000", "750", "500", "250", "0"];

  return (
    <section className="rounded-2xl border border-[#e3e9f2] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3
            size={26}
            className="text-[#0969e8]"
            strokeWidth={3}
          />

          <h2 className="text-base font-bold text-[#10213f] sm:text-xl">
            Movimentação de Estoque
          </h2>
        </div>

        <select
          aria-label="Período do gráfico"
          defaultValue="7"
          className="rounded-full border border-[#dfe6f0] bg-white px-3 py-2 text-xs text-[#34435d] outline-none sm:text-sm"
        >
          <option value="7">Últimos 7 dias</option>
          <option value="15">Últimos 15 dias</option>
          <option value="30">Últimos 30 dias</option>
        </select>
      </div>

      <div className="w-full">
        <svg
          viewBox="0 0 650 220"
          preserveAspectRatio="none"
          className="h-[190px] w-full sm:h-[220px]"
          role="img"
          aria-label="Gráfico ilustrativo da movimentação de estoque nos últimos sete dias"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#0969e8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0969e8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[25, 65, 105, 145, 185].map((y, index) => (
            <g key={y}>
              <line
                x1="60"
                y1={y}
                x2="625"
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />

              <text
                x="48"
                y={y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="13"
              >
                {axisLabels[index]}
              </text>
            </g>
          ))}

          {chartPoints.map(([x]) => (
            <line
              key={x}
              x1={x}
              y1="25"
              x2={x}
              y2="185"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          <polygon
            points={`60,185 ${linePoints} 600,185`}
            fill={`url(#${gradientId})`}
          />

          <polyline
            points={linePoints}
            fill="none"
            stroke="#0969e8"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chartPoints.map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="4.5"
              fill="white"
              stroke="#0969e8"
              strokeWidth="3"
            />
          ))}

          {days.map((day, index) => (
            <text
              key={day}
              x={chartPoints[index][0]}
              y="212"
              textAnchor="middle"
              fill="#475569"
              fontSize="13"
            >
              {day}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
}
