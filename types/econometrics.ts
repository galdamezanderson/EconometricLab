export interface DatoHistorico {
  anio: number;
  valor: number;
}

export interface MetricaModelo {
  Modelo: "Naive" | "Holt" | "ARIMA" | string;
  RMSE: number;
  MAE: number;
  MAPE: number;
}

export interface PronosticoAnual {
  anio: number;
  naive: number;
  holt: number;
  arima: number;
}

export interface ArimaDetalle {
  modelo: string;
  parametros: unknown[];
}

export interface DiagnosticoLjungBox {
  estadistico: number;
  p_valor: number;
}

export interface ResultadosEconometricos {
  indicador: string;
  pais: string;
  unidad: string;
  fuente: string;
  pregunta: string;
  periodo_inicio: number;
  periodo_final: number;
  observaciones: number;
  periodo_entrenamiento: [number, number];
  periodo_prueba: [number, number];
  mejor_modelo: string;
  metricas: MetricaModelo[];
  pronosticos: PronosticoAnual[];
  arima: ArimaDetalle;
  diagnostico_ljung_box: DiagnosticoLjungBox;
}

export interface EstadisticasPeriodo {
  inicioAnio: number;
  finAnio: number;
  observaciones: number;
  valorInicial: number;
  valorFinal: number;
  promedio: number;
  minimo: DatoHistorico;
  maximo: DatoHistorico;
  cambioPuntosPorcentuales: number;
}

export interface DatasetEconometrico {
  datos: DatoHistorico[];
  metricas: MetricaModelo[];
  pronosticos: PronosticoAnual[];
  resultados: ResultadosEconometricos;
  resumenHistorico: EstadisticasPeriodo;
  resumenEntrenamiento: EstadisticasPeriodo;
  resumenPrueba: EstadisticasPeriodo;
  mejorMetrica: MetricaModelo;
  reduccionErrorHoltVsNaive: {
    rmsePct: number;
    maePct: number;
    mapePct: number;
  };
}
