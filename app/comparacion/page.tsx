import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { formatDecimal } from "@/lib/format";
import { PagePager, SectionHeader } from "@/components/SectionHeader";
import { MetricsComparisonChart } from "@/components/charts/MetricsComparisonChart";
import { TimeSeriesChart } from "@/components/charts/TimeSeriesChart";

export const metadata: Metadata = {
  title: "Comparación y Pronósticos",
  description:
    "Tabla de RMSE, MAE y MAPE, selección del mejor modelo (Holt) y comparación visual de pronósticos 2026–2030.",
};

export default async function ComparacionPage() {
  const {
    datos,
    metricas,
    pronosticos,
    resultados,
    mejorMetrica,
    reduccionErrorHoltVsNaive,
  } = await getEconometricDataset();

  return (
    <div className="space-y-8">
      <SectionHeader
        step="05"
        eyebrow="Evaluación comparativa"
        title="Comparación de precisión y pronósticos 2026–2030"
        description="Contraste cuantitativo entre Naive, Holt y ARIMA(0,1,0) en la muestra de prueba (2018–2025) y proyección sobre el horizonte futuro 2026–2030."
        badge={`Mejor modelo: ${resultados.mejor_modelo}`}
      />

      {/* Destacado del ganador */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Resultado de la evaluación fuera de muestra (2018–2025)
            </p>
            <h2 className="mt-1 text-lg font-bold text-emerald-950">
              Holt obtuvo el menor error en las tres métricas evaluadas
            </h2>
            <p className="mt-1 text-sm text-emerald-900">
              Frente a Naive y {resultados.arima.modelo}, Holt redujo el RMSE en{" "}
              <strong className="font-semibold">
                {formatDecimal(reduccionErrorHoltVsNaive.rmsePct, 2)}%
              </strong>
              , el MAE en{" "}
              <strong className="font-semibold">
                {formatDecimal(reduccionErrorHoltVsNaive.maePct, 2)}%
              </strong>{" "}
              y el MAPE en{" "}
              <strong className="font-semibold">
                {formatDecimal(reduccionErrorHoltVsNaive.mapePct, 2)}%
              </strong>
              .
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-emerald-300 bg-white px-4 py-3 text-right font-mono tabular-nums">
            <span className="block text-[11px] uppercase text-slate-500">
              MAPE Holt
            </span>
            <span className="text-xl font-bold text-emerald-700">
              {formatDecimal(mejorMetrica.MAPE, 2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Tabla de métricas */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Métricas de error en el conjunto de prueba (2018–2025)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Cifras exactas exportadas desde{" "}
            <span className="font-mono">manufactura_metricas.json</span>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3">Modelo</th>
                <th className="px-5 py-3 text-right">RMSE</th>
                <th className="px-5 py-3 text-right">MAE</th>
                <th className="px-5 py-3 text-right">MAPE (%)</th>
                <th className="px-5 py-3">Evaluación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
              {metricas.map((m) => {
                const isBest = m.Modelo === resultados.mejor_modelo;
                return (
                  <tr
                    key={m.Modelo}
                    className={isBest ? "bg-emerald-50/40" : "hover:bg-slate-50/70"}
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {m.Modelo === "ARIMA" ? "ARIMA(0,1,0)" : m.Modelo}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-slate-800">
                      {formatDecimal(m.RMSE, 6)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-slate-800">
                      {formatDecimal(m.MAE, 6)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-slate-800">
                      {formatDecimal(m.MAPE, 5)}%
                    </td>
                    <td className="px-5 py-3.5">
                      {isBest ? (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          Mejor modelo
                        </span>
                      ) : m.Modelo === "ARIMA" ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                          Equivalente a Naive
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          Referencia base
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Gráfico de barras interactivo de métricas */}
      <MetricsComparisonChart
        metricas={metricas}
        mejorModelo={resultados.mejor_modelo}
      />

      {/* Gráfico comparativo de serie histórica vs pronósticos */}
      <TimeSeriesChart
        datos={datos}
        pronosticos={pronosticos}
        trainRange={resultados.periodo_entrenamiento}
        testRange={resultados.periodo_prueba}
        mode="forecast"
        title="Comparación de pronósticos (2026–2030) frente a la serie histórica"
        subtitle="Separación explícita entre los valores observados (hasta 2025) y el horizonte proyectado (2026–2030). Activa o desactiva cada modelo y alterna entre vista detallada y completa."
      />

      {/* Tabla numérica de pronósticos 2026-2030 */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Pronósticos puntuales por año (2026–2030)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Valores en {resultados.unidad.toLowerCase()} procedentes de{" "}
            <span className="font-mono">manufactura_pronosticos.json</span>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3">Año proyectado</th>
                <th className="px-5 py-3 text-right">Holt (Mejor modelo)</th>
                <th className="px-5 py-3 text-right">Naive</th>
                <th className="px-5 py-3 text-right">ARIMA(0,1,0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
              {pronosticos.map((p) => (
                <tr key={p.anio} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                    {p.anio}
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-semibold text-emerald-700">
                    {formatDecimal(p.holt, 6)}%
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-slate-700">
                    {formatDecimal(p.naive, 6)}%
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-amber-800">
                    {formatDecimal(p.arima, 6)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PagePager currentHref="/comparacion" />
    </div>
  );
}
