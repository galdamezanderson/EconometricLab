import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { formatDecimal, formatPct } from "@/lib/format";
import { PagePager, SectionHeader } from "@/components/SectionHeader";

export const metadata: Metadata = {
  title: "Modelos Econométricos",
  description:
    "Funcionamiento, formulación y resultados individuales de los modelos Naive, Holt y ARIMA(0,1,0).",
};

export default async function ModelosPage() {
  const { metricas, pronosticos, resultados } = await getEconometricDataset();

  const naiveM = metricas.find((m) => m.Modelo === "Naive")!;
  const holtM = metricas.find((m) => m.Modelo === "Holt")!;
  const arimaM = metricas.find((m) => m.Modelo === "ARIMA")!;

  const p2026 = pronosticos[0];
  const p2030 = pronosticos[pronosticos.length - 1];

  return (
    <div className="space-y-8">
      <SectionHeader
        step="04"
        eyebrow="Especificación y estimación"
        title="Modelos evaluados: Naive, Holt y ARIMA"
        description="Análisis individual de los tres enfoques univariados estimados sobre la serie histórica de El Salvador, su lógica matemática, resultados en prueba y diagnóstico residual."
        badge={`Mejor modelo: ${resultados.mejor_modelo}`}
      />

      {/* Nota clave sobre equivalencia ARIMA(0,1,0) y Naive */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
        <h2 className="text-sm font-semibold text-amber-950">
          Observación metodológica clave: ¿por qué ARIMA(0,1,0) equivale a Naive?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-amber-900">
          El procedimiento automático de selección identificó un modelo{" "}
          <span className="font-mono font-semibold">{resultados.arima.modelo}</span>{" "}
          sin parámetros autorregresivos ni de media móvil (
          <span className="font-mono">parametros: []</span>) y sin término de
          deriva. En forma de ecuación,{" "}
          <span className="font-mono">y_t − y_(t−1) = ε_t</span> corresponde a
          una caminata aleatoria pura, cuyo predictor óptimo para cualquier
          horizonte futuro es exactamente la última observación disponible (
          <span className="font-mono">{formatDecimal(p2026.arima, 6)}%</span>).
          Por ello, sus métricas de error en prueba y sus pronósticos 2026–2030
          coinciden exactamente con los del modelo <strong>Naive</strong>.
        </p>
      </div>

      {/* Fichas individuales */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 1. Naive */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
              Modelo 01
            </span>
            <span className="text-xs font-medium text-slate-500">
              Referencia base (benchmark)
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">Naive</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Establece que el mejor pronóstico para cualquier período futuro es el
            último valor observado sin incorporar tendencia ni ajuste dinámico.
            Funciona como línea base mínima: todo modelo más complejo debe
            superar su desempeño fuera de muestra.
          </p>

          <div className="mt-4 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-800">
            ŷ_(T+h|T) = y_T
          </div>

          <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-slate-500">RMSE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(naiveM.RMSE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(naiveM.MAE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAPE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(naiveM.MAPE, 5)}%
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2">
              <dt className="text-slate-500">Proyección 2026 → 2030</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatPct(p2026.naive)} → {formatPct(p2030.naive)}
              </dd>
            </div>
          </dl>
        </article>

        {/* 2. Holt */}
        <article className="flex flex-col rounded-xl border-2 border-emerald-500 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-900">
              Modelo 02
            </span>
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              Menor error en prueba
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">
            Suavizamiento Exponencial de Holt
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Extiende el suavizamiento exponencial simple incorporando dos
            ecuaciones recursivas: una para el nivel local y otra para la
            pendiente de tendencia. Al ponderar con mayor peso la dinámica
            reciente, captura la trayectoria descendente del peso manufacturero.
          </p>

          <div className="mt-4 rounded-lg bg-emerald-50/70 p-3 font-mono text-xs text-emerald-950">
            ŷ_(T+h|T) = l_T + h · b_T
          </div>

          <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-slate-500">RMSE (prueba)</dt>
              <dd className="font-mono font-semibold text-emerald-800">
                {formatDecimal(holtM.RMSE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAE (prueba)</dt>
              <dd className="font-mono font-semibold text-emerald-800">
                {formatDecimal(holtM.MAE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAPE (prueba)</dt>
              <dd className="font-mono font-semibold text-emerald-800">
                {formatDecimal(holtM.MAPE, 5)}%
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2">
              <dt className="text-slate-500">Proyección 2026 → 2030</dt>
              <dd className="font-mono font-semibold text-emerald-800">
                {formatPct(p2026.holt)} → {formatPct(p2030.holt)}
              </dd>
            </div>
          </dl>
        </article>

        {/* 3. ARIMA */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-amber-100 px-2.5 py-1 font-mono text-xs font-semibold text-amber-900">
              Modelo 03
            </span>
            <span className="font-mono text-xs font-medium text-slate-600">
              {resultados.arima.modelo}
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">
            {resultados.arima.modelo}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            En la metodología Box-Jenkins, un modelo ARIMA(p,d,q) combina
            diferenciación de orden <span className="font-mono">d</span> con
            términos autorregresivos (<span className="font-mono">p</span>) y de
            medias móviles (<span className="font-mono">q</span>). En esta serie
            se seleccionó <span className="font-mono">d = 1</span>,{" "}
            <span className="font-mono">p = 0</span> y{" "}
            <span className="font-mono">q = 0</span>, indicando que tras tomar
            la primera diferencia los cambios se comportan como ruido blanco.
          </p>

          <div className="mt-4 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-800">
            (1 − B) y_t = ε_t · parámetros: []
          </div>

          <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-slate-500">RMSE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(arimaM.RMSE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(arimaM.MAE, 6)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">MAPE (prueba)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDecimal(arimaM.MAPE, 5)}%
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2">
              <dt className="text-slate-500">Proyección 2026 → 2030</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatPct(p2026.arima)} → {formatPct(p2030.arima)}
              </dd>
            </div>
          </dl>
        </article>
      </div>

      {/* Diagnóstico de Ljung-Box */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Diagnóstico de residuos: prueba de Ljung-Box
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estadístico Q de Ljung-Box
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {formatDecimal(resultados.diagnostico_ljung_box.estadistico, 5)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Valor p (p-value)
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {formatDecimal(resultados.diagnostico_ljung_box.p_valor, 6)}
            </p>
          </div>
          <div className="flex items-center text-sm leading-relaxed text-slate-600">
            <p>
              Con un valor <span className="font-mono">p = {formatDecimal(resultados.diagnostico_ljung_box.p_valor, 4)}</span>{" "}
              (ampliamente superior a <span className="font-mono">0,05</span>), no
              se rechaza la hipótesis nula de ausencia de autocorrelación en los
              residuos: la estructura lineal restante es compatible con ruido
              blanco.
            </p>
          </div>
        </div>
      </section>

      <PagePager currentHref="/modelos" />
    </div>
  );
}
