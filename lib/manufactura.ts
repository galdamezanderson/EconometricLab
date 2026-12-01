import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import type {
  DatasetEconometrico,
  DatoHistorico,
  EstadisticasPeriodo,
  MetricaModelo,
  PronosticoAnual,
  ResultadosEconometricos,
} from "@/types/econometrics";

const DATA_DIR = path.join(process.cwd(), "public", "data");

async function readJsonFile<T>(filename: string): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

function calcularEstadisticas(serie: DatoHistorico[]): EstadisticasPeriodo {
  if (serie.length === 0) {
    throw new Error("La serie histórica no contiene observaciones.");
  }

  const ordenada = [...serie].sort((a, b) => a.anio - b.anio);
  let minimo = ordenada[0];
  let maximo = ordenada[0];
  let suma = 0;

  for (const punto of ordenada) {
    suma += punto.valor;
    if (punto.valor < minimo.valor) {
      minimo = punto;
    }
    if (punto.valor > maximo.valor) {
      maximo = punto;
    }
  }

  const primero = ordenada[0];
  const ultimo = ordenada[ordenada.length - 1];

  return {
    inicioAnio: primero.anio,
    finAnio: ultimo.anio,
    observaciones: ordenada.length,
    valorInicial: primero.valor,
    valorFinal: ultimo.valor,
    promedio: suma / ordenada.length,
    minimo,
    maximo,
    cambioPuntosPorcentuales: ultimo.valor - primero.valor,
  };
}

export async function getEconometricDataset(): Promise<DatasetEconometrico> {
  "use cache";
  cacheLife("max");

  const [datos, metricas, pronosticos, resultados] = await Promise.all([
    readJsonFile<DatoHistorico[]>("manufactura_datos.json"),
    readJsonFile<MetricaModelo[]>("manufactura_metricas.json"),
    readJsonFile<PronosticoAnual[]>("manufactura_pronosticos.json"),
    readJsonFile<ResultadosEconometricos>("manufactura_resultados.json"),
  ]);

  const datosOrdenados = [...datos].sort((a, b) => a.anio - b.anio);
  const pronosticosOrdenados = [...pronosticos].sort((a, b) => a.anio - b.anio);

  const [trainStart, trainEnd] = resultados.periodo_entrenamiento;
  const [testStart, testEnd] = resultados.periodo_prueba;

  const serieEntrenamiento = datosOrdenados.filter(
    (d) => d.anio >= trainStart && d.anio <= trainEnd
  );
  const seriePrueba = datosOrdenados.filter(
    (d) => d.anio >= testStart && d.anio <= testEnd
  );

  const mejorMetrica =
    metricas.find((m) => m.Modelo === resultados.mejor_modelo) ?? metricas[0];
  const naiveMetrica =
    metricas.find((m) => m.Modelo === "Naive") ?? metricas[0];

  const reduccionPct = (base: number, nuevo: number): number =>
    base === 0 ? 0 : ((base - nuevo) / base) * 100;

  return {
    datos: datosOrdenados,
    metricas,
    pronosticos: pronosticosOrdenados,
    resultados,
    resumenHistorico: calcularEstadisticas(datosOrdenados),
    resumenEntrenamiento: calcularEstadisticas(serieEntrenamiento),
    resumenPrueba: calcularEstadisticas(seriePrueba),
    mejorMetrica,
    reduccionErrorHoltVsNaive: {
      rmsePct: reduccionPct(naiveMetrica.RMSE, mejorMetrica.RMSE),
      maePct: reduccionPct(naiveMetrica.MAE, mejorMetrica.MAE),
      mapePct: reduccionPct(naiveMetrica.MAPE, mejorMetrica.MAPE),
    },
  };
}

