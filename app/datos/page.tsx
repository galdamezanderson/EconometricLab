import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { formatDecimal, formatPct, formatSignedPp } from "@/lib/format";
import { PagePager, SectionHeader } from "@/components/SectionHeader";
import { TimeSeriesChart } from "@/components/charts/TimeSeriesChart";
import { DataTable } from "@/components/DataTable";

export const metadata: Metadata = {
  title: "Datos Históricos",
  description:
    "Evolución histórica 1965–2025 de la participación del sector manufacturero en el PIB de El Salvador.",
};

export default async function DatosPage() {
  const { datos, resultados, resumenHistorico } = await getEconometricDataset();

  return (
    <div className="space-y-8">
      <SectionHeader
        step="02"
        eyebrow="Serie temporal observada"
        title="Evolución histórica de la participación manufacturera en el PIB"
        description={`Serie anual oficial de ${resultados.pais} (${resultados.indicador}) expresada en ${resultados.unidad.toLowerCase()}, procedente del ${resultados.fuente} para el período ${resultados.periodo_inicio}–${resultados.periodo_final}.`}
      />

      {/* Tarjetas de metadatos y descriptivos */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Valor inicial ({resumenHistorico.inicioAnio})
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatPct(resumenHistorico.valorInicial)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Inicio de la serie histórica
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Máximo histórico ({resumenHistorico.maximo.anio})
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatPct(resumenHistorico.maximo.valor)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Techo de participación manufacturera
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Mínimo y cierre ({resumenHistorico.minimo.anio})
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatPct(resumenHistorico.minimo.valor)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Registro más reciente observado
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Promedio histórico (1965–2025)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatPct(resumenHistorico.promedio)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Cambio acumulado: {formatSignedPp(resumenHistorico.cambioPuntosPorcentuales)}
          </p>
        </div>
      </section>

      {/* Gráfico interactivo de la serie histórica */}
      <TimeSeriesChart
        datos={datos}
        mode="historical"
        title="Participación manufacturera en el PIB de El Salvador (1965–2025)"
        subtitle={`Indicador ${resultados.indicador} · ${resultados.unidad} · Fuente: ${resultados.fuente}.`}
      />

      {/* Lectura económica de la serie */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            Lectura económica de los datos observados
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            La trayectoria histórica evidencia fases diferenciadas: una expansión
            inicial hacia el máximo de{" "}
            <strong className="font-semibold text-slate-900">
              {formatDecimal(resumenHistorico.maximo.valor, 2)}%
            </strong>{" "}
            en {resumenHistorico.maximo.anio}, una contracción marcada a fines de
            los años setenta e inicios de los ochenta, una recuperación en torno
            al 20% a finales de los ochenta y primeros años noventa, y una
            tendencia descendente gradual a partir de la década de 2000 que
            lleva la participación manufacturera desde valores cercanos al 19,5%
            en 2000 hasta{" "}
            <strong className="font-semibold text-slate-900">
              {formatDecimal(resumenHistorico.valorFinal, 2)}%
            </strong>{" "}
            en {resumenHistorico.finAnio}.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Especificación del conjunto de datos
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <strong className="font-medium text-slate-900">Fuente:</strong>{" "}
              {resultados.fuente}
            </li>
            <li>
              <strong className="font-medium text-slate-900">Código:</strong>{" "}
              <span className="font-mono">{resultados.indicador}</span>
            </li>
            <li>
              <strong className="font-medium text-slate-900">Unidad:</strong>{" "}
              {resultados.unidad}
            </li>
            <li>
              <strong className="font-medium text-slate-900">Frecuencia:</strong>{" "}
              Anual ({resultados.observaciones} observaciones continuas)
            </li>
          </ul>
        </div>
      </section>

      {/* Tabla filtrable */}
      <DataTable
        datos={datos}
        trainRange={resultados.periodo_entrenamiento}
        testRange={resultados.periodo_prueba}
      />

      <PagePager currentHref="/datos" />
    </div>
  );
}
