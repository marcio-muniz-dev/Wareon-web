"use client";

import { useId, useState } from "react";
import { BarChart3 } from "lucide-react";

export type MovementChartPeriod = "7" | "15" | "30";

export interface MovementChartSeries {
  name: string;
  color: string;
  values: number[];
}

interface MovementChartProps {
  title?: string;
  labels?: string[];
  series?: MovementChartSeries[];
  showPeriodSelector?: boolean;
  period?: MovementChartPeriod;
  onPeriodChange?: (period: MovementChartPeriod) => void;
}

export function MovementChart({
  title = "Movimentação de Estoque",
  labels,
  series,
  showPeriodSelector = true,
  period = "7",
  onPeriodChange,
}: MovementChartProps) {
  const chartId = useId();
  const gradientId = `chartFill-${chartId.replace(/:/g, "")}`;

  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);

  const defaultPoints: [number, number][] = [
    [60, 145],
    [150, 105],
    [240, 80],
    [330, 112],
    [420, 77],
    [510, 112],
    [600, 78],
  ];

  const defaultDays = ["Ter", "Qua", "Qui", "Sex", "Sáb", "Dom", "Seg"];

  const chartLabels: string[] =
    labels && labels.length > 0 ? labels : defaultDays;

  const chartSeriesInput: MovementChartSeries[] = series ?? [];

  const hasCustomData = Boolean(
    labels?.length && chartSeriesInput.length,
  );

  const chartXs = chartLabels.map((_, index) =>
    chartLabels.length === 1
      ? 330
      : 60 + (index * 540) / (chartLabels.length - 1),
  );

  const maxValue = hasCustomData
    ? Math.max(
        1,
        ...chartSeriesInput.flatMap((item) => item.values),
      )
    : 1000;

  const plotTop = 25;
  const plotBottom = 185;

  const chartSeries = hasCustomData
    ? chartSeriesInput.map((item) => ({
        name: item.name,
        color: item.color,
        points: chartLabels.map((_, index) => {
          const value = item.values[index] ?? 0;

          return {
            x: chartXs[index],
            y:
              plotBottom -
              (value / maxValue) * (plotBottom - plotTop),
            value,
          };
        }),
      }))
    : [
        {
          name: "Movimentações",
          color: "#0969e8",
          points: defaultPoints.map(([x, y]) => ({
            x,
            y,
            value: 0,
          })),
        },
      ];

  const axisLabels = hasCustomData
    ? [
        maxValue,
        maxValue * 0.75,
        maxValue * 0.5,
        maxValue * 0.25,
        0,
      ].map((value) =>
        Math.round(value).toLocaleString("pt-BR"),
      )
    : ["1.000", "750", "500", "250", "0"];

  function shouldShowLabel(index: number, total: number, step: number) {
    return (
      index === 0 ||
      index === total - 1 ||
      index % step === 0
    );
  }

  const desktopLabelStep =
    period === "30" ? 5 : period === "15" ? 2 : 1;

  // No mobile, mantém todos os rótulos em 7 dias e distribui
  // cinco rótulos igualmente nos períodos de 15 e 30 dias.
  const mobileLabelCount =
    period === "7" ? chartLabels.length : Math.min(5, chartLabels.length);

  const mobileLabelIndexes = new Set(
    Array.from({ length: mobileLabelCount }, (_, index) =>
      mobileLabelCount <= 1
        ? 0
        : Math.round(
            (index * (chartLabels.length - 1)) /
              (mobileLabelCount - 1),
          ),
    ),
  );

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
            {title}
          </h2>
        </div>

        {showPeriodSelector && (
          <select
            aria-label="Período do gráfico"
            value={period}
            onChange={(event) => {
              setSelectedPoint(null);

              onPeriodChange?.(
                event.target.value as MovementChartPeriod,
              );
            }}
            className="rounded-full border border-[#dfe6f0] bg-white px-3 py-2 text-xs text-[#34435d] outline-none sm:text-sm"
          >
            <option value="7">Últimos 7 dias</option>
            <option value="15">Últimos 15 dias</option>
            <option value="30">Últimos 30 dias</option>
          </select>
        )}
      </div>

      {hasCustomData && (
        <div className="mb-3 flex flex-wrap gap-4">
          {chartSeries.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-xs text-slate-600"
            >
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              {item.name}
            </div>
          ))}
        </div>
      )}

      <div className="w-full">
        <svg
          viewBox="0 0 650 220"
          preserveAspectRatio="none"
          className="h-[190px] w-full sm:h-[220px]"
          role="img"
          aria-label={`Gráfico de ${title}`}
        >
          <defs>
            {chartSeries.map((item, index) => (
              <linearGradient
                key={item.name}
                id={`${gradientId}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={item.color}
                  stopOpacity="0.25"
                />

                <stop
                  offset="100%"
                  stopColor={item.color}
                  stopOpacity="0.02"
                />
              </linearGradient>
            ))}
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

          {chartXs.map((x, index) => (
            <line
              key={`${x}-${index}`}
              x1={x}
              y1="25"
              x2={x}
              y2="185"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          {chartSeries.map((item, index) => {
            const linePoints = item.points
              .map(({ x, y }) => `${x},${y}`)
              .join(" ");

            const firstPoint = item.points[0];
            const lastPoint = item.points[item.points.length - 1];

            return (
              <g key={item.name}>
                <polygon
                  points={`${firstPoint.x},185 ${linePoints} ${lastPoint.x},185`}
                  fill={`url(#${gradientId}-${index})`}
                />

                <polyline
                  points={linePoints}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {item.points.map((point, pointIndex) => (
                  <circle
                    key={`${point.x}-${pointIndex}`}
                    cx={point.x}
                    cy={point.y}
                    r={selectedPoint === pointIndex ? 6 : 4.5}
                    fill="white"
                    stroke={item.color}
                    strokeWidth="3"
                    className="cursor-pointer outline-none"
                    tabIndex={hasCustomData ? 0 : -1}
                    role={hasCustomData ? "button" : undefined}
                    aria-label={
                      hasCustomData
                        ? `${chartLabels[pointIndex]}: ${item.name}, ${point.value}`
                        : undefined
                    }
                    onPointerEnter={() => {
                      if (hasCustomData) {
                        setSelectedPoint(pointIndex);
                      }
                    }}
                    onClick={() => {
                      if (hasCustomData) {
                        setSelectedPoint(pointIndex);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        setSelectedPoint(pointIndex);
                      }
                    }}
                  >
                    {hasCustomData && (
                      <title>
                        {chartLabels[pointIndex]}: {point.value}
                      </title>
                    )}
                  </circle>
                ))}
              </g>
            );
          })}

          {chartLabels.map((day, index) => {
            const showDesktopLabel = shouldShowLabel(
              index,
              chartLabels.length,
              desktopLabelStep,
            );

            const showMobileLabel = mobileLabelIndexes.has(index);

            return (
              <g key={`${day}-${index}`}>
                {showDesktopLabel && (
                  <text
                    x={chartXs[index]}
                    y="212"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="13"
                    className="hidden sm:block"
                  >
                    {day}
                  </text>
                )}

                {showMobileLabel && (
                  <text
                    x={chartXs[index]}
                    y="212"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="14"
                    fontWeight="600"
                    className="sm:hidden"
                  >
                    {day}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {hasCustomData && selectedPoint !== null && (
        <div
          className="mt-3 rounded-xl border border-[#e3e9f2] bg-[#f8faff] p-3"
          aria-live="polite"
        >
          <p className="mb-2 text-sm font-semibold text-[#10213f]">
            {chartLabels[selectedPoint]}
          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {chartSeries.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 text-xs text-slate-600"
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span>{item.name}:</span>

                <strong className="text-[#10213f]">
                  {item.points[selectedPoint].value.toLocaleString(
                    "pt-BR",
                  )}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasCustomData && selectedPoint === null && (
        <p className="mt-3 text-center text-xs text-slate-400">
          Selecione um ponto do gráfico para ver os detalhes do dia.
        </p>
      )}
    </section>
  );
}