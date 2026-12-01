import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { formatDecimal, formatPct, formatSignedPp } from "@/lib/format";
import { PagePager, SectionHeader } from "@/components/SectionHeader";

export const metadata: Metadata = {
  title: "Conclusiones",
  description:
    "Interpretación económica de la participación manufacturera proyectada en El Salvador (2026–2030) y limitaciones del estudio.",
};

export default async function ConclusionesPage() {
  const {
    resultados,
    resumenHistorico,
    pronosticos,
    mejorMetrica,
  } = await getEconometricDataset();

  const p2026 = pronosticos[0];
  const p2030 = pronosticos[pronosticos.length - 1];
  const variacionHolt = p2030.holt - resumenHistorico.valorFinal;

  return (
    <div className="space-y-8">
      <SectionHeader
        step="06"
        eyebrow="Síntesis e implicaciones"
        title="Conclusiones económicas y limitaciones del análisis"
        description="Respuesta a la pregunta de investigación basada estrictamente en la evidencia empírica 1965–2025 y el desempeño comparativo de los modelos."
      />

      {/* Respuesta directa */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0f2942]">
          Respuesta a la pregunta de investigación
        </p>
        <p className="mt-2 text-base font-medium text-slate-900">
          {resultados.pregunta}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          De acuerdo con el modelo seleccionado por menor error fuera de muestra (
          <strong className="font-semibold text-emerald-800">
            {resultados.mejor_modelo}
          </strong>
          , con <span className="font-mono">MAPE = {formatDecimal(mejorMetrica.MAPE, 2)}%</span>),
          la participación del sector manufacturero en el PIB de El Salvador
          continuaría una trayectoria moderadamente descendente en el corto y
          mediano plazo: pasaría de{" "}
          <strong className="font-semibold text-slate-900">
            {formatPct(resumenHistorico.valorFinal)}
          </strong>{" "}
          en {resumenHistorico.finAnio} a{" "}
          <strong className="font-semibold text-slate-900">
            {formatPct(p2026.holt)}
          </strong>{" "}
          en {p2026.anio} y alcanzaría{" "}
          <strong className="font-semibold text-slate-900">
            {formatPct(p2030.holt)}
          </strong>{" "}
          en {p2030.anio} (una variación acumulada de{" "}
          <span className="font-mono">{formatSignedPp(variacionHolt)}</span>{" "}
          respecto a {resumenHistorico.finAnio}). En contraste, tanto{" "}
          <strong>Naive</strong> como{" "}
          <strong>{resultados.arima.modelo}</strong> proyectan una estabilización
          horizontal en{" "}
          <strong className="font-semibold text-slate-900">
            {formatPct(p2030.naive)}
          </strong>{" "}
          al no incorporar componente de tendencia.
        </p>
      </section>

      {/* Interpretación y limitaciones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Interpretación económica de los hallazgos
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
            <li>
              <strong className="font-semibold text-slate-900">
                1. Terciarización gradual de la estructura productiva:
              </strong>{" "}
              La caída acumulada de{" "}
              <span className="font-mono">
                {formatSignedPp(resumenHistorico.cambioPuntosPorcentuales)}
              </span>{" "}
              entre {resumenHistorico.inicioAnio} y {resumenHistorico.finAnio}{" "}
              refleja que otros sectores (como servicios y comercio) han ganado
              peso relativo dentro del PIB respecto a la manufactura tradicional.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                2. Superioridad del componente de tendencia (Holt):
              </strong>{" "}
              En una serie que desciende de manera sostenida en la última
              década, ignorar la pendiente local penaliza el ajuste predictivo,
              explicando por qué Holt supera a Naive y a{" "}
              <span className="font-mono">{resultados.arima.modelo}</span> en
              RMSE, MAE y MAPE.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                3. Comportamiento de caminata aleatoria en primeras diferencias:
              </strong>{" "}
              El diagnóstico de Ljung-Box (
              <span className="font-mono">
                Q = {formatDecimal(resultados.diagnostico_ljung_box.estadistico, 4)}
                , p = {formatDecimal(resultados.diagnostico_ljung_box.p_valor, 4)}
              </span>
              ) confirma que las variaciones anuales no presentan autocorrelación
              explotable en el esquema ARIMA univariado sin variables exógenas.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Limitaciones metodológicas a considerar
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
            <li>
              <strong className="font-semibold text-slate-900">
                1. Naturaleza estrictamente univariada:
              </strong>{" "}
              Los modelos utilizan únicamente la historia propia de la serie{" "}
              <span className="font-mono">{resultados.indicador}</span> y no
              incorporan covariables macroeconómicas (inversión extranjera
              directa, costos energéticos, demanda externa estadounidense o
              política industrial).
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                2. Extrapolación lineal de la tendencia en Holt:
              </strong>{" "}
              Si ocurrieran cambios de régimen, reformas productivas o choques
              externos entre 2026 y 2030, una extrapolación lineal de la
              pendiente reciente puede sobreestimar o subestimar la trayectoria
              efectiva.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                3. Incertidumbre creciente con el horizonte:
              </strong>{" "}
              Al tratarse de pronósticos puntuales a cinco años vista sobre datos
              anuales, los errores acumulados aumentan conforme avanza el
              horizonte desde 2026 hacia 2030.
            </li>
          </ul>
        </section>
      </div>

      <PagePager currentHref="/conclusiones" />
    </div>
  );
}
