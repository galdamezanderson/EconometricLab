"use client";

import { useMemo, useState } from "react";
import type { DatoHistorico } from "@/types/econometrics";
import { formatDecimal } from "@/lib/format";

interface DataTableProps {
  datos: DatoHistorico[];
  trainRange: [number, number];
  testRange: [number, number];
}

type RegimeFilter = "todos" | "entrenamiento" | "prueba";

export function DataTable({ datos, trainRange, testRange }: DataTableProps) {
  const [filter, setFilter] = useState<RegimeFilter>("todos");
  const [searchYear, setSearchYear] = useState("");
  const [descending, setDescending] = useState(true);

  const filtered = useMemo(() => {
    const query = searchYear.trim();
    const list = datos.filter((d) => {
      if (
        filter === "entrenamiento" &&
        (d.anio < trainRange[0] || d.anio > trainRange[1])
      ) {
        return false;
      }
      if (
        filter === "prueba" &&
        (d.anio < testRange[0] || d.anio > testRange[1])
      ) {
        return false;
      }
      if (query && !String(d.anio).includes(query)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) =>
      descending ? b.anio - a.anio : a.anio - b.anio
    );
  }, [datos, filter, searchYear, descending, trainRange, testRange]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Tabla de observaciones históricas (1965–2025)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Mostrando {filtered.length} de {datos.length} observaciones anuales oficiales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(
              [
                { id: "todos", label: "Todos" },
                { id: "entrenamiento", label: "Entrenamiento" },
                { id: "prueba", label: "Prueba" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  filter === opt.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            inputMode="numeric"
            value={searchYear}
            onChange={(e) => setSearchYear(e.target.value)}
            placeholder="Filtrar año..."
            aria-label="Filtrar por año"
            className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0f2942] focus:outline-none"
          />

          <button
            type="button"
            onClick={() => setDescending((v) => !v)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Orden: {descending ? "2025 → 1965" : "1965 → 2025"}
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3">Año</th>
              <th className="px-4 py-3">Participación (% del PIB)</th>
              <th className="px-4 py-3">Submuestra</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.map((row) => {
              const isTest =
                row.anio >= testRange[0] && row.anio <= testRange[1];
              return (
                <tr key={row.anio} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {row.anio}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-700 tabular-nums">
                    {formatDecimal(row.valor, 6)}%
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isTest
                          ? "bg-amber-100 text-amber-800"
                          : "bg-sky-100 text-sky-900"
                      }`}
                    >
                      {isTest ? "Prueba (2018–2025)" : "Entrenamiento (1965–2017)"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  No hay observaciones que coincidan con el filtro aplicado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
