export interface NavSection {
  href: string;
  label: string;
  shortLabel: string;
  step: string;
  description: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    href: "/",
    label: "Inicio",
    shortLabel: "Inicio",
    step: "01",
    description: "Pregunta de investigación, relevancia económica y resumen ejecutivo.",
  },
  {
    href: "/datos",
    label: "Datos",
    shortLabel: "Datos",
    step: "02",
    description: "Evolución histórica 1965–2025 del sector manufacturero en el PIB.",
  },
  {
    href: "/preparacion",
    label: "Preparación",
    shortLabel: "Preparación",
    step: "03",
    description: "Partición temporal entre entrenamiento (1965–2017) y prueba (2018–2025).",
  },
  {
    href: "/modelos",
    label: "Modelos",
    shortLabel: "Modelos",
    step: "04",
    description: "Formulación, diagnóstico y resultados de Naive, Holt y ARIMA(0,1,0).",
  },
  {
    href: "/comparacion",
    label: "Comparación",
    shortLabel: "Comparación",
    step: "05",
    description: "Evaluación comparativa de errores (RMSE, MAE, MAPE) y pronósticos 2026–2030.",
  },
  {
    href: "/conclusiones",
    label: "Conclusiones",
    shortLabel: "Conclusiones",
    step: "06",
    description: "Interpretación económica de la trayectoria proyectada y limitaciones.",
  },
  {
    href: "/metodologia",
    label: "Metodología",
    shortLabel: "Metodología",
    step: "07",
    description: "Fuente del Banco Mundial, flujo econométrico en R y arquitectura web.",
  },
];

export function formatDecimal(value: number, decimals = 2): string {
  return value.toLocaleString("es-SV", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPct(value: number, decimals = 2): string {
  return `${formatDecimal(value, decimals)}%`;
}

export function formatSignedPp(value: number, decimals = 2): string {
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${formatDecimal(value, decimals)} pp`;
}
