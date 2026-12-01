import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { formatPct, formatSignedPp } from "@/lib/format";
import { PagePager, SectionHeader } from "@/components/SectionHeader";
import { TimeSeriesChart } from "@/components/charts/TimeSeriesChart";

export const metadata: Metadata = {
  title: "Preparación de Datos",
  description:
    "División temporal entre conjunto de entrenamiento (1965–2017) y conjunto de prueba (2018–2025).",
};

export default async function PreparacionPage() {
  const {
    datos,
    resultados,
    resumenEntrenamiento,
    resumenPrueba,
  } = await getEconometricDataset();

  const [trainStart, trainEnd] = resultados.periodo_entrenamiento;
  const [testStart, testEnd] = resultados.periodo_prueba;

  const pctTrain =
    (resumenEntrenamiento.observaciones / resultados.observaciones) * 100;
  const pctTest =
    (resumenPrueba.observaciones / resultados.observaciones) * 100;

  return (
    <div className="space-y-8">
      <SectionHeader
        step="03"
        eyebrow="Validación fuera de muestra"
        title="Preparación y partición temporal: entrenamiento y prueba"
        description="En econometría de series temporales el orden cronológico es esencial: dividimos la muestra en un bloque de estimación (1965–2017) y un horizonte reservado de evaluación fuera de muestra (2018–2025)."
      />

      {/* Tarjetas comparativas de partición */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-sky-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
              Conjunto de entrenamiento
            </span>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {pctTrain.toFixed(1)}% de la muestra
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {trainStart}–{trainEnd}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {resumenEntrenamiento.observaciones} observaciones anuales utilizadas para estimar los parámetros de Naive, Holt y ARIMA.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div>
              <dt className="text-slate-500">Promedio</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenEntrenamiento.promedio)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Rango observado</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenEntrenamiento.minimo.valor)} –{" "}
                {formatPct(resumenEntrenamiento.maximo.valor)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Cierre en {trainEnd}</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenEntrenamiento.valorFinal)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Variación neta</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatSignedPp(resumenEntrenamiento.cambioPuntosPorcentuales)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Conjunto de prueba (out-of-sample)
            </span>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {pctTest.toFixed(1)}% de la muestra
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {testStart}–{testEnd}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {resumenPrueba.observaciones} observaciones reservadas para medir la capacidad predictiva real mediante RMSE, MAE y MAPE.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div>
              <dt className="text-slate-500">Promedio</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenPrueba.promedio)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Rango observado</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenPrueba.minimo.valor)} –{" "}
                {formatPct(resumenPrueba.maximo.valor)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Inicio en {testStart}</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatPct(resumenPrueba.valorInicial)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Variación neta</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatSignedPp(resumenPrueba.cambioPuntosPorcentuales)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Gráfico con división sombreada */}
      <TimeSeriesChart
        datos={datos}
        trainRange={resultados.periodo_entrenamiento}
        testRange={resultados.periodo_prueba}
        mode="split"
        title="Partición temporal sobre la serie histórica (1965–2025)"
        subtitle="La línea vertical punteada separa la muestra de estimación (1965–2017) del período de validación fuera de muestra (2018–2025)."
      />

      {/* Fundamento econométrico */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          ¿Por qué se utiliza una partición cronológica y no muestreo aleatorio?
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-5 text-sm leading-relaxed text-slate-600 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-slate-900">
              1. Preservación de la dependencia temporal
            </h3>
            <p className="mt-1">
              Las observaciones macroeconómicas anuales están autocorrelacionadas:
              el nivel manufacturero del año <span className="font-mono">t</span>{" "}
              depende de su trayectoria previa en{" "}
              <span className="font-mono">t−1</span>. Mezclar años aleatoriamente
              introduciría fuga de información del futuro hacia el pasado (<em>data leakage</em>).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">
              2. Evaluación realista de horizonte multipaso
            </h3>
            <p className="mt-1">
              El bloque {testStart}–{testEnd} incluye un tramo de descenso
              pronunciado (de {formatPct(resumenPrueba.valorInicial)} en{" "}
              {testStart} a {formatPct(resumenPrueba.valorFinal)} en {testEnd}),
              lo que pone a prueba si cada modelo captura adecuadamente la
              persistencia de nivel o la tendencia reciente sin sobreajustarse.
            </p>
          </div>
        </div>
      </section>

      <PagePager currentHref="/preparacion" />
    </div>
  );
}
