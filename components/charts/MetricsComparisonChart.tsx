"use client";

import { useState } from "react";
import type { MetricaModelo } from "@/types/econometrics";
import { formatDecimal } from "@/lib/format";

interface MetricsComparisonChartProps {
  metricas: MetricaModelo[];
  mejorModelo: string;
}

type MetricKey = "RMSE" | "MAE" | "MAPE";

const METRIC_META: Record<
  MetricKey,
  { label: string; unit: string; description: string }
> = {
  RMSE: {
    label: "RMSE (Raíz del Error Cuadrático Medio)",
    unit: "pp",
    description: "Penaliza en mayor medida las desviaciones grandes en puntos porcentuales.",
  },
  MAE: {
    label: "MAE (Error Absoluto Medio)",
    unit: "pp",
    description: "Promedio de la magnitud absoluta de los errores en el período de prueba.",
  },
  MAPE: {
    label: "MAPE (Error Porcentual Absoluto Medio)",
    unit: "%",
    description: "Error relativo promedio respecto a los valores reales de 2018–2025.",
  },
};

export function MetricsComparisonChart({
  metricas,
  mejorModelo,
}: MetricsComparisonChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("MAPE");

  const maxVal = Math.max(...metricas.map((m) => m[selectedMetric]), 1);
  const meta = METRIC_META[selectedMetric];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Comparación visual de errores en prueba (2018–2025)
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {meta.description} Menor valor indica mejor desempeño predictivo.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(["RMSE", "MAE", "MAPE"] as MetricKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedMetric(key)}
              className={`rounded-md px-3 py-1.5 font-mono font-medium transition-colors ${
                selectedMetric === key
                  ? "bg-[#0f2942] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>{meta.label}</span>
          <span>Unidad: {meta.unit}</span>
        </div>

        {metricas.map((m) => {
          const val = m[selectedMetric];
          const pctWidth = Math.max(8, (val / maxVal) * 100);
          const isBest = m.Modelo === mejorModelo;

          return (
            <div key={m.Modelo} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    {m.Modelo === "ARIMA" ? "ARIMA(0,1,0)" : m.Modelo}
                  </span>
                  {isBest ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Menor error
                    </span>
                  ) : null}
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatDecimal(val, selectedMetric === "MAPE" ? 5 : 6)}{" "}
                  {meta.unit}
                </span>
              </div>

              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isBest
                      ? "bg-emerald-600"
                      : m.Modelo === "ARIMA"
                        ? "bg-amber-500"
                        : "bg-slate-500"
                  }`}
                  style={{ width: `${pctWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
