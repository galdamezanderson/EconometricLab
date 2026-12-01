"use client";

import { useCallback, useMemo, useState } from "react";
import type { DatoHistorico, PronosticoAnual } from "@/types/econometrics";
import { formatDecimal } from "@/lib/format";

const SVG_WIDTH = 880;
const SVG_HEIGHT = 370;
const SVG_PAD = { top: 28, right: 26, bottom: 44, left: 54 };
const PLOT_W = SVG_WIDTH - SVG_PAD.left - SVG_PAD.right;
const PLOT_H = SVG_HEIGHT - SVG_PAD.top - SVG_PAD.bottom;

type ChartMode = "historical" | "split" | "forecast";

interface TimeSeriesChartProps {
  datos: DatoHistorico[];
  pronosticos?: PronosticoAnual[];
  trainRange?: [number, number];
  testRange?: [number, number];
  mode: ChartMode;
  title: string;
  subtitle?: string;
}

interface CombinedPoint {
  anio: number;
  historico: number | null;
  holt: number | null;
  naive: number | null;
  arima: number | null;
  regimen: "entrenamiento" | "prueba" | "historico" | "pronostico";
}

export function TimeSeriesChart({
  datos,
  pronosticos = [],
  trainRange = [1965, 2017],
  testRange = [2018, 2025],
  mode,
  title,
  subtitle,
}: TimeSeriesChartProps) {
  const [zoomRecent, setZoomRecent] = useState(mode === "forecast");
  const [showHolt, setShowHolt] = useState(true);
  const [showNaive, setShowNaive] = useState(true);
  const [showArima, setShowArima] = useState(true);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const allPoints = useMemo<CombinedPoint[]>(() => {
    const map = new Map<number, CombinedPoint>();

    for (const d of datos) {
      let regimen: CombinedPoint["regimen"] = "historico";
      if (mode === "split" || mode === "forecast") {
        if (d.anio >= trainRange[0] && d.anio <= trainRange[1]) {
          regimen = "entrenamiento";
        } else if (d.anio >= testRange[0] && d.anio <= testRange[1]) {
          regimen = "prueba";
        }
      }
      map.set(d.anio, {
        anio: d.anio,
        historico: d.valor,
        holt: null,
        naive: null,
        arima: null,
        regimen,
      });
    }

    if (mode === "forecast") {
      for (const p of pronosticos) {
        map.set(p.anio, {
          anio: p.anio,
          historico: null,
          holt: p.holt,
          naive: p.naive,
          arima: p.arima,
          regimen: "pronostico",
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.anio - b.anio);
  }, [datos, pronosticos, mode, trainRange, testRange]);

  const visiblePoints = useMemo(() => {
    if (mode === "forecast" && zoomRecent) {
      return allPoints.filter((p) => p.anio >= 2010);
    }
    return allPoints;
  }, [allPoints, mode, zoomRecent]);

  const lastHistorical = useMemo(() => {
    const hist = visiblePoints.filter((p) => p.historico !== null);
    return hist[hist.length - 1] ?? null;
  }, [visiblePoints]);

  // Dimensiones del lienzo SVG
  const width = SVG_WIDTH;
  const height = SVG_HEIGHT;
  const pad = SVG_PAD;
  const plotW = PLOT_W;
  const plotH = PLOT_H;

  const { minY, maxY, yTicks } = useMemo(() => {
    const values: number[] = [];
    for (const pt of visiblePoints) {
      if (pt.historico !== null) values.push(pt.historico);
      if (mode === "forecast") {
        if (showHolt && pt.holt !== null) values.push(pt.holt);
        if (showNaive && pt.naive !== null) values.push(pt.naive);
        if (showArima && pt.arima !== null) values.push(pt.arima);
      }
    }
    const rawMin = values.length > 0 ? Math.min(...values) : 10;
    const rawMax = values.length > 0 ? Math.max(...values) : 22;
    const minVal = Math.floor(rawMin - 0.8);
    const maxVal = Math.ceil(rawMax + 0.8);
    const span = Math.max(2, maxVal - minVal);
    const step = span <= 6 ? 1 : 2;
    const ticks: number[] = [];
    for (let v = minVal; v <= maxVal; v += step) {
      ticks.push(v);
    }
    return { minY: minVal, maxY: maxVal, yTicks: ticks };
  }, [visiblePoints, mode, showHolt, showNaive, showArima]);

  const minX = visiblePoints[0]?.anio ?? 1965;
  const maxX = visiblePoints[visiblePoints.length - 1]?.anio ?? 2025;

  const xScale = useCallback(
    (anio: number) => {
      if (maxX === minX) return SVG_PAD.left + PLOT_W / 2;
      return SVG_PAD.left + ((anio - minX) / (maxX - minX)) * PLOT_W;
    },
    [minX, maxX]
  );

  const yScale = useCallback(
    (val: number) => {
      if (maxY === minY) return SVG_PAD.top + PLOT_H / 2;
      return SVG_PAD.top + ((maxY - val) / (maxY - minY)) * PLOT_H;
    },
    [minY, maxY]
  );

  const historicalPath = useMemo(() => {
    const pts = visiblePoints.filter((p) => p.historico !== null);
    return pts
      .map(
        (p, idx) =>
          `${idx === 0 ? "M" : "L"} ${xScale(p.anio).toFixed(2)} ${yScale(p.historico!).toFixed(2)}`
      )
      .join(" ");
  }, [visiblePoints, xScale, yScale]);

  const historicalAreaPath = useMemo(() => {
    const pts = visiblePoints.filter((p) => p.historico !== null);
    if (pts.length === 0) return "";
    const line = pts
      .map(
        (p, idx) =>
          `${idx === 0 ? "M" : "L"} ${xScale(p.anio).toFixed(2)} ${yScale(p.historico!).toFixed(2)}`
      )
      .join(" ");
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${line} L ${xScale(last.anio).toFixed(2)} ${(SVG_PAD.top + PLOT_H).toFixed(2)} L ${xScale(first.anio).toFixed(2)} ${(SVG_PAD.top + PLOT_H).toFixed(2)} Z`;
  }, [visiblePoints, xScale, yScale]);

  const buildForecastPath = (key: "holt" | "naive" | "arima") => {
    const fPts = visiblePoints.filter((p) => p[key] !== null);
    if (fPts.length === 0) return "";
    const parts: string[] = [];
    if (lastHistorical && lastHistorical.historico !== null) {
      parts.push(
        `M ${xScale(lastHistorical.anio).toFixed(2)} ${yScale(lastHistorical.historico).toFixed(2)}`
      );
      for (const p of fPts) {
        parts.push(`L ${xScale(p.anio).toFixed(2)} ${yScale(p[key]!).toFixed(2)}`);
      }
    } else {
      fPts.forEach((p, idx) => {
        parts.push(
          `${idx === 0 ? "M" : "L"} ${xScale(p.anio).toFixed(2)} ${yScale(p[key]!).toFixed(2)}`
        );
      });
    }
    return parts.join(" ");
  };

  const holtPath = mode === "forecast" ? buildForecastPath("holt") : "";
  const naivePath = mode === "forecast" ? buildForecastPath("naive") : "";
  const arimaPath = mode === "forecast" ? buildForecastPath("arima") : "";

  const xTicks = useMemo(() => {
    if (visiblePoints.length <= 24) {
      return visiblePoints
        .filter((p) => p.anio % 2 === 0 || p.anio === minX || p.anio === maxX)
        .map((p) => p.anio);
    }
    return visiblePoints
      .filter((p) => p.anio % 10 === 0 || p.anio === minX || p.anio === maxX)
      .map((p) => p.anio);
  }, [visiblePoints, minX, maxX]);

  const activePoint = useMemo(() => {
    if (hoveredYear !== null) {
      const found = visiblePoints.find((p) => p.anio === hoveredYear);
      if (found) return found;
    }
    return visiblePoints[visiblePoints.length - 1] ?? null;
  }, [hoveredYear, visiblePoints]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(pad.left, Math.min(pad.left + plotW, relX));
    const ratio = (clampedX - pad.left) / plotW;
    const approxYear = Math.round(minX + ratio * (maxX - minX));
    const nearest = visiblePoints.reduce((best, curr) =>
      Math.abs(curr.anio - approxYear) < Math.abs(best.anio - approxYear)
        ? curr
        : best
    );
    setHoveredYear(nearest.anio);
  };

  const splitX =
    trainRange[1] >= minX && testRange[0] <= maxX
      ? xScale(trainRange[1] + 0.5)
      : null;

  const forecastDividerX =
    mode === "forecast" && lastHistorical
      ? xScale(lastHistorical.anio + 0.5)
      : null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "forecast" ? (
            <>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setZoomRecent(true)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    zoomRecent
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  2010–2030 (Detalle)
                </button>
                <button
                  type="button"
                  onClick={() => setZoomRecent(false)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    !zoomRecent
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  1965–2030 (Completa)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowHolt((v) => !v)}
                aria-pressed={showHolt}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  showHolt
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Holt
              </button>
              <button
                type="button"
                onClick={() => setShowNaive((v) => !v)}
                aria-pressed={showNaive}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  showNaive
                    ? "border-slate-300 bg-slate-100 text-slate-900"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-slate-500" />
                Naive
              </button>
              <button
                type="button"
                onClick={() => setShowArima((v) => !v)}
                aria-pressed={showArima}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  showArima
                    ? "border-amber-300 bg-amber-50 text-amber-900"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-amber-600" />
                ARIMA(0,1,0)
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Panel de lectura interactiva del punto seleccionado */}
      {activePoint ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-bold text-slate-900">
              Año {activePoint.anio}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                activePoint.regimen === "pronostico"
                  ? "bg-emerald-100 text-emerald-800"
                  : activePoint.regimen === "prueba"
                    ? "bg-amber-100 text-amber-800"
                    : activePoint.regimen === "entrenamiento"
                      ? "bg-sky-100 text-sky-900"
                      : "bg-slate-200 text-slate-700"
              }`}
            >
              {activePoint.regimen === "pronostico"
                ? "Pronóstico"
                : activePoint.regimen === "prueba"
                  ? "Prueba (2018–2025)"
                  : activePoint.regimen === "entrenamiento"
                    ? "Entrenamiento (1965–2017)"
                    : "Histórico"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            {activePoint.historico !== null ? (
              <span className="text-slate-700">
                Observado:{" "}
                <strong className="font-semibold text-slate-950">
                  {formatDecimal(activePoint.historico, 4)}% del PIB
                </strong>
              </span>
            ) : null}
            {mode === "forecast" && activePoint.regimen === "pronostico" ? (
              <>
                {showHolt && activePoint.holt !== null ? (
                  <span className="text-emerald-800">
                    Holt:{" "}
                    <strong className="font-semibold">
                      {formatDecimal(activePoint.holt, 4)}%
                    </strong>
                  </span>
                ) : null}
                {showNaive && activePoint.naive !== null ? (
                  <span className="text-slate-700">
                    Naive:{" "}
                    <strong className="font-semibold">
                      {formatDecimal(activePoint.naive, 4)}%
                    </strong>
                  </span>
                ) : null}
                {showArima && activePoint.arima !== null ? (
                  <span className="text-amber-800">
                    ARIMA(0,1,0):{" "}
                    <strong className="font-semibold">
                      {formatDecimal(activePoint.arima, 4)}%
                    </strong>
                  </span>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mt-3 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoveredYear(null)}
          className="h-auto w-full touch-pan-y select-none"
        >
          <defs>
            <linearGradient id="histAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f2942" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0f2942" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Sombreado de entrenamiento / prueba */}
          {mode === "split" && splitX !== null ? (
            <>
              <rect
                x={pad.left}
                y={pad.top}
                width={Math.max(0, splitX - pad.left)}
                height={plotH}
                fill="#e0f2fe"
                fillOpacity="0.35"
              />
              <rect
                x={splitX}
                y={pad.top}
                width={Math.max(0, pad.left + plotW - splitX)}
                height={plotH}
                fill="#fef3c7"
                fillOpacity="0.45"
              />
              <line
                x1={splitX}
                y1={pad.top}
                x2={splitX}
                y2={pad.top + plotH}
                stroke="#b45309"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={pad.left + 10}
                y={pad.top + 18}
                fontSize="11"
                fontWeight="600"
                fill="#0369a1"
              >
                Entrenamiento (1965–2017 · 53 obs.)
              </text>
              <text
                x={splitX + 8}
                y={pad.top + 18}
                fontSize="11"
                fontWeight="600"
                fill="#92400e"
              >
                Prueba (2018–2025 · 8 obs.)
              </text>
            </>
          ) : null}

          {/* Sombreado de pronóstico */}
          {mode === "forecast" && forecastDividerX !== null ? (
            <>
              <rect
                x={forecastDividerX}
                y={pad.top}
                width={Math.max(0, pad.left + plotW - forecastDividerX)}
                height={plotH}
                fill="#ecfdf5"
                fillOpacity="0.7"
              />
              <line
                x1={forecastDividerX}
                y1={pad.top}
                x2={forecastDividerX}
                y2={pad.top + plotH}
                stroke="#059669"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={forecastDividerX - 8}
                y={pad.top + 16}
                textAnchor="end"
                fontSize="11"
                fontWeight="600"
                fill="#334155"
              >
                Datos históricos
              </text>
              <text
                x={forecastDividerX + 8}
                y={pad.top + 16}
                textAnchor="start"
                fontSize="11"
                fontWeight="600"
                fill="#047857"
              >
                Horizonte 2026–2030
              </text>
            </>
          ) : null}

          {/* Líneas horizontales y eje Y */}
          {yTicks.map((tick) => {
            const y = yScale(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + plotW}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                  className="tabular-nums"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Eje X */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#cbd5e1"
            strokeWidth="1.2"
          />
          {xTicks.map((yr) => {
            const x = xScale(yr);
            return (
              <g key={yr}>
                <line
                  x1={x}
                  y1={pad.top + plotH}
                  x2={x}
                  y2={pad.top + plotH + 5}
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={pad.top + plotH + 20}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#64748b"
                  className="tabular-nums"
                >
                  {yr}
                </text>
              </g>
            );
          })}

          {/* Área bajo serie histórica */}
          {mode !== "split" && historicalAreaPath ? (
            <path d={historicalAreaPath} fill="url(#histAreaGrad)" />
          ) : null}

          {/* Serie histórica */}
          {historicalPath ? (
            <path
              d={historicalPath}
              fill="none"
              stroke="#0f2942"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null}

          {/* Puntos históricos */}
          {visiblePoints
            .filter((p) => p.historico !== null)
            .map((p) => (
              <circle
                key={`h-${p.anio}`}
                cx={xScale(p.anio)}
                cy={yScale(p.historico!)}
                r={activePoint?.anio === p.anio ? 4.5 : visiblePoints.length <= 24 ? 2.8 : 2}
                fill={
                  mode === "split" && p.regimen === "prueba"
                    ? "#b45309"
                    : "#0f2942"
                }
                stroke="#ffffff"
                strokeWidth={activePoint?.anio === p.anio ? 1.5 : 0.8}
              />
            ))}

          {/* Pronósticos */}
          {mode === "forecast" && showNaive && naivePath ? (
            <path
              d={naivePath}
              fill="none"
              stroke="#64748b"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          ) : null}

          {mode === "forecast" && showArima && arimaPath ? (
            <path
              d={arimaPath}
              fill="none"
              stroke="#d97706"
              strokeWidth="2"
              strokeDasharray="2 4"
              strokeLinecap="round"
            />
          ) : null}

          {mode === "forecast" && showHolt && holtPath ? (
            <path
              d={holtPath}
              fill="none"
              stroke="#059669"
              strokeWidth="2.6"
              strokeDasharray="7 3"
              strokeLinecap="round"
            />
          ) : null}

          {/* Marcadores de pronóstico */}
          {mode === "forecast"
            ? visiblePoints
                .filter((p) => p.regimen === "pronostico")
                .map((p) => (
                  <g key={`f-${p.anio}`}>
                    {showNaive && p.naive !== null ? (
                      <circle
                        cx={xScale(p.anio)}
                        cy={yScale(p.naive)}
                        r={activePoint?.anio === p.anio ? 5 : 3.8}
                        fill="#64748b"
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    ) : null}
                    {showArima && p.arima !== null ? (
                      <rect
                        x={xScale(p.anio) - 3.5}
                        y={yScale(p.arima) - 3.5}
                        width="7"
                        height="7"
                        transform={`rotate(45 ${xScale(p.anio)} ${yScale(p.arima)})`}
                        fill="none"
                        stroke="#d97706"
                        strokeWidth="2"
                      />
                    ) : null}
                    {showHolt && p.holt !== null ? (
                      <circle
                        cx={xScale(p.anio)}
                        cy={yScale(p.holt)}
                        r={activePoint?.anio === p.anio ? 5.2 : 4}
                        fill="#059669"
                        stroke="#ffffff"
                        strokeWidth="1.4"
                      />
                    ) : null}
                  </g>
                ))
            : null}

          {/* Línea guía vertical al pasar el cursor */}
          {activePoint ? (
            <line
              x1={xScale(activePoint.anio)}
              y1={pad.top}
              x2={xScale(activePoint.anio)}
              y2={pad.top + plotH}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ) : null}
        </svg>
      </div>

      {/* Leyenda */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-[#0f2942]" />
            Serie histórica observada (1965–2025)
          </span>
          {mode === "forecast" ? (
            <>
              {showHolt ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
                  Holt (mejor modelo)
                </span>
              ) : null}
              {showNaive ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-500" />
                  Naive
                </span>
              ) : null}
              {showArima ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rotate-45 border border-amber-600" />
                  ARIMA(0,1,0) (superpuesto a Naive)
                </span>
              ) : null}
            </>
          ) : null}
        </div>
        <span>Desliza o pasa el cursor sobre la gráfica para inspeccionar cada año.</span>
      </div>
    </section>
  );
}
