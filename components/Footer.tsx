import Link from "next/link";
import { NAV_SECTIONS } from "@/lib/format";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Econometric Lab · Análisis de Series Temporales
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Indicador <span className="font-mono font-medium">NV.IND.MANF.ZS</span> · Sector manufacturero de El Salvador (% del PIB), 1965–2025 y pronósticos 2026–2030. Fuente: Banco Mundial.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
            {NAV_SECTIONS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-slate-900 hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
