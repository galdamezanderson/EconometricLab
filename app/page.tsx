import Link from "next/link";
import { getEconometricDataset } from "@/lib/manufactura";
import {
  NAV_SECTIONS,
  formatDecimal,
  formatPct,
  formatSignedPp,
} from "@/lib/format";
import { PagePager } from "@/components/SectionHeader";

export default async function InicioPage() {
  const {
    resultados,
    resumenHistorico,
    mejorMetrica,
    pronosticos,
  } = await getEconometricDataset();

  const ultimoPronostico = pronosticos[pronosticos.length - 1];

  return (
    <div className="space-y-10">
      {/* Hero / Presentación */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-[#0f2942] via-[#133657] to-[#1b466e] p-6 text-white shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-200">
          <span className="rounded-full bg-white/10 px-3 py-1 font-mono">
            Indicador: {resultados.indicador}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1">
            {resultados.pais}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1">
            Fuente: {resultados.fuente}
          </span>
        </div>

        <h1 className="mt-4 max-w-4xl text-2xl font-bold tracking-tight sm:text-4xl">
          Econometric Lab: Evolución y Proyección del Sector Manufacturero en El Salvador
        </h1>

        <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
            Pregunta de investigación
          </p>
          <p className="mt-1.5 text-base font-medium leading-relaxed text-white sm:text-xl">
            {resultados.pregunta}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/datos"
            className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0f2942] shadow-xs transition-colors hover:bg-slate-100"
          >
            Explorar serie histórica (1965–2025)
          </Link>
          <Link
            href="/comparacion"
            className="inline-flex items-center rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            Ver comparación y pronósticos 2026–2030
          </Link>
        </div>
      </section>

      {/* Tarjetas de métricas clave */}
      <section aria-label="Indicadores principales">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Cobertura histórica
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {resultados.periodo_inicio}–{resultados.periodo_final}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {resultados.observaciones} observaciones anuales ({resultados.unidad})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Cambio estructural observado
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {formatPct(resumenHistorico.valorInicial)} →{" "}
              {formatPct(resumenHistorico.valorFinal)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Variación neta: {formatSignedPp(resumenHistorico.cambioPuntosPorcentuales)}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Modelo ganador en prueba
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-950">
              {resultados.mejor_modelo}
            </p>
            <p className="mt-1 font-mono text-xs text-emerald-900 tabular-nums">
              RMSE {formatDecimal(mejorMetrica.RMSE, 4)} · MAPE{" "}
              {formatDecimal(mejorMetrica.MAPE, 2)}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Proyección Holt a 2030
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {formatPct(ultimoPronostico.holt)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Horizonte 2026–2030 (Naive/ARIMA:{" "}
              {formatPct(ultimoPronostico.naive)})
            </p>
          </div>
        </div>
      </section>

      {/* Relevancia económica y presentación */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Relevancia económica y propósito del estudio
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
            <p>
              La participación del valor agregado manufacturero en el Producto
              Interno Bruto (<span className="font-mono font-medium text-slate-800">{resultados.indicador}</span>)
              es un indicador estructural clave para evaluar la capacidad de
              transformación productiva, generación de empleo formal y
              diversificación exportadora de una economía pequeña y abierta como
              la de {resultados.pais}.
            </p>
            <p>
              Entre {resultados.periodo_inicio} y {resultados.periodo_final}, el
              peso relativo de la manufactura transitó desde niveles cercanos al{" "}
              <strong className="font-semibold text-slate-900">
                {formatPct(resumenHistorico.maximo.valor)}
              </strong>{" "}
              (alcanzado en {resumenHistorico.maximo.anio}) hasta{" "}
              <strong className="font-semibold text-slate-900">
                {formatPct(resumenHistorico.minimo.valor)}
              </strong>{" "}
              en {resumenHistorico.minimo.anio}. Analizar esta dinámica mediante
              modelos univariados de series temporales permite proyectar su
              trayectoria probable hacia el horizonte 2026–2030 bajo criterios
              transparentes de validación fuera de muestra.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">
            Ficha técnica del estudio
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">País</dt>
              <dd className="font-medium text-slate-900">{resultados.pais}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Indicador</dt>
              <dd className="font-mono font-medium text-slate-900">
                {resultados.indicador}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Entrenamiento</dt>
              <dd className="font-mono font-medium text-slate-900">
                {resultados.periodo_entrenamiento[0]}–
                {resultados.periodo_entrenamiento[1]}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Prueba</dt>
              <dd className="font-mono font-medium text-slate-900">
                {resultados.periodo_prueba[0]}–{resultados.periodo_prueba[1]}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Modelos evaluados</dt>
              <dd className="font-medium text-slate-900">
                Naive, Holt, {resultados.arima.modelo}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Mapa de secciones */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Estructura de la investigación
          </h2>
          <p className="text-sm text-slate-600">
            Navega por las siete secciones del laboratorio econométrico.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NAV_SECTIONS.filter((s) => s.href !== "/").map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#0f2942]/40 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#0f2942]">
                  Sección {section.step}
                </span>
                <span className="text-xs font-medium text-slate-400 group-hover:text-[#0f2942]">
                  Explorar →
                </span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {section.label}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {section.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <PagePager currentHref="/" />
    </div>
  );
}
