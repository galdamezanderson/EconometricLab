import type { Metadata } from "next";
import { getEconometricDataset } from "@/lib/manufactura";
import { PagePager, SectionHeader } from "@/components/SectionHeader";

export const metadata: Metadata = {
  title: "Metodología",
  description:
    "Fuente de datos del Banco Mundial, flujo econométrico reproducible en R y arquitectura web en Next.js.",
};

export default async function MetodologiaPage() {
  const { resultados } = await getEconometricDataset();

  const jsonFiles = [
    {
      name: "manufactura_datos.json",
      route: "/data/manufactura_datos.json",
      desc: "Serie histórica anual 1965–2025 (61 pares anio/valor).",
    },
    {
      name: "manufactura_metricas.json",
      route: "/data/manufactura_metricas.json",
      desc: "Métricas RMSE, MAE y MAPE de Naive, Holt y ARIMA en prueba (2018–2025).",
    },
    {
      name: "manufactura_pronosticos.json",
      route: "/data/manufactura_pronosticos.json",
      desc: "Pronósticos puntuales 2026–2030 por modelo.",
    },
    {
      name: "manufactura_resultados.json",
      route: "/data/manufactura_resultados.json",
      desc: "Metadatos del estudio, selección del mejor modelo, especificación ARIMA y prueba Ljung-Box.",
    },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        step="07"
        eyebrow="Reproducibilidad y arquitectura"
        title="Metodología econométrica y arquitectura del proyecto"
        description="Trazabilidad completa desde la obtención de datos del Banco Mundial y su estimación en R hasta la capa de visualización en Next.js."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fuente */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <span className="font-mono text-xs font-semibold text-[#0f2942]">
            Etapa 01
          </span>
          <h2 className="mt-2 text-base font-semibold text-slate-900">
            Fuente de datos oficial
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Se emplea el indicador{" "}
            <span className="font-mono font-medium text-slate-900">
              {resultados.indicador}
            </span>{" "}
            del <strong className="font-semibold text-slate-900">{resultados.fuente}</strong>{" "}
            para <strong className="font-semibold text-slate-900">{resultados.pais}</strong>,
            medido en <span className="lowercase">{resultados.unidad}</span> con
            cobertura continua de {resultados.periodo_inicio} a{" "}
            {resultados.periodo_final} ({resultados.observaciones} años).
          </p>
        </section>

        {/* Procedimiento en R */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <span className="font-mono text-xs font-semibold text-[#0f2942]">
            Etapa 02
          </span>
          <h2 className="mt-2 text-base font-semibold text-slate-900">
            Procedimiento econométrico en R
          </h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm text-slate-600">
            <li>
              Construcción de la serie temporal anual y división cronológica en
              entrenamiento ({resultados.periodo_entrenamiento[0]}–
              {resultados.periodo_entrenamiento[1]}) y prueba (
              {resultados.periodo_prueba[0]}–{resultados.periodo_prueba[1]}).
            </li>
            <li>
              Estimación de <strong>Naive</strong>, <strong>Holt</strong> y{" "}
              <strong>ARIMA</strong> (resultando{" "}
              <span className="font-mono">{resultados.arima.modelo}</span>).
            </li>
            <li>
              Cálculo de RMSE, MAE y MAPE fuera de muestra y prueba de
              independencia residual de Ljung-Box.
            </li>
            <li>
              Reestimación sobre la serie completa para proyectar el horizonte
              2026–2030 y exportación inmutable a JSON.
            </li>
          </ol>
        </section>

        {/* Arquitectura web */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <span className="font-mono text-xs font-semibold text-[#0f2942]">
            Etapa 03
          </span>
          <h2 className="mt-2 text-base font-semibold text-slate-900">
            Arquitectura de Econometric Lab
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li>
              <strong className="text-slate-900">Framework:</strong> Next.js
              16.4.6 con App Router y rutas dedicadas por sección.
            </li>
            <li>
              <strong className="text-slate-900">Lenguaje y estilos:</strong>{" "}
              TypeScript estricto y Tailwind CSS v4 con tipografía tabular.
            </li>
            <li>
              <strong className="text-slate-900">Visualización:</strong>{" "}
              Gráficos SVG interactivos nativos en React sin librerías externas
              pesadas ni alteración de los cálculos de R.
            </li>
            <li>
              <strong className="text-slate-900">Capa de datos:</strong> Lectura
              tipada y en caché desde <span className="font-mono">public/data/</span>.
            </li>
          </ul>
        </section>
      </div>

      {/* Endpoints públicos verificados */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Archivos fuente en <span className="font-mono">public/data/</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Todos los datos mostrados en la aplicación provienen directamente de
            estos cuatro archivos generados en R, accesibles también vía HTTP en
            Next.js.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {jsonFiles.map((file) => (
            <div
              key={file.name}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-mono text-sm font-semibold text-slate-900">
                  {file.name}
                </p>
                <p className="text-xs text-slate-600">{file.desc}</p>
              </div>
              <a
                href={file.route}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-[#0f2942] hover:bg-slate-100"
              >
                {file.route} ↗
              </a>
            </div>
          ))}
        </div>
      </section>

      <PagePager currentHref="/metodologia" />
    </div>
  );
}
