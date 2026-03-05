import * as fs from "fs";
import * as path from "path";
import { fetchMonthlyAvg } from "./api";
import {
  PromedioMensualOutput,
  PromedioAnualPorMesOutput,
  PromedioMensualEntry,
  PromedioAnualPorMesEntry,
} from "./types";

const START_YEAR = 2016;
const START_MONTH = 3;
const END_YEAR = 2026;
const END_MONTH = 3;

async function generateMonthlyAverages(): Promise<PromedioMensualOutput> {
  const data: Record<string, PromedioMensualEntry[]> = {};

  let year = START_YEAR;
  let month = START_MONTH;
  let count = 0;

  while (year < END_YEAR || (year === END_YEAR && month <= END_MONTH)) {
    count++;
    console.log(
      `[Mensual] Consultando ${year}-${String(month).padStart(2, "0")}...`
    );

    const results = await fetchMonthlyAvg(year, month);

    for (const r of results) {
      if (!data[r.embalse_nombre]) {
        data[r.embalse_nombre] = [];
      }
      data[r.embalse_nombre].push({
        año: year,
        mes: month,
        promedio_agua_actual: Math.round(r.avg_agua_actual * 100) / 100,
      });
    }

    // Avanzar al siguiente mes
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }

  console.log(
    `[Mensual] Completado: ${count} meses, ${Object.keys(data).length} embalses`
  );

  return {
    metadata: {
      generatedAt: new Date().toISOString(),
      periodoInicio: `${START_YEAR}-${String(START_MONTH).padStart(2, "0")}`,
      periodoFin: `${END_YEAR}-${String(END_MONTH).padStart(2, "0")}`,
    },
    data,
  };
}

function generateMonthlyGlobalAverages(
  monthlyData: Record<string, PromedioMensualEntry[]>
): PromedioAnualPorMesOutput {
  const data: Record<string, PromedioAnualPorMesEntry[]> = {};

  for (const [embalse, entries] of Object.entries(monthlyData)) {
    // Agrupar por mes (1-12), acumular valores
    const mesSums: Record<number, { sum: number; count: number }> = {};

    for (const entry of entries) {
      if (!mesSums[entry.mes]) {
        mesSums[entry.mes] = { sum: 0, count: 0 };
      }
      mesSums[entry.mes].sum += entry.promedio_agua_actual;
      mesSums[entry.mes].count++;
    }

    // Convertir a array ordenado por mes
    data[embalse] = Object.keys(mesSums)
      .map(Number)
      .sort((a, b) => a - b)
      .map((mes) => ({
        mes,
        promedio_agua_actual:
          Math.round((mesSums[mes].sum / mesSums[mes].count) * 100) / 100,
      }));
  }

  console.log(
    `[Anual por mes] Completado: ${Object.keys(data).length} embalses`
  );

  return {
    metadata: {
      generatedAt: new Date().toISOString(),
      periodoInicio: `${START_YEAR}-${String(START_MONTH).padStart(2, "0")}`,
      periodoFin: `${END_YEAR}-${String(END_MONTH).padStart(2, "0")}`,
    },
    data,
  };
}

async function main() {
  const outDir = path.resolve(__dirname, "..");

  console.log("=== Generando promedios mensuales (10 años) ===");
  const monthly = await generateMonthlyAverages();
  const monthlyPath = path.join(outDir, "promedio-diez-por-mes.json");
  fs.writeFileSync(monthlyPath, JSON.stringify(monthly, null, 2), "utf-8");
  console.log(`Escrito: ${monthlyPath}\n`);

  console.log("=== Generando promedios anuales por mes ===");
  const yearlyByMonth = generateMonthlyGlobalAverages(monthly.data);
  const yearlyPath = path.join(outDir, "promedio-anual-por-mes.json");
  fs.writeFileSync(yearlyPath, JSON.stringify(yearlyByMonth, null, 2), "utf-8");
  console.log(`Escrito: ${yearlyPath}\n`);

  console.log("Listo!");
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
