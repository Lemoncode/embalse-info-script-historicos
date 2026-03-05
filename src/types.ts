// Respuesta de ArcGIS para consultas estadísticas
export interface ArcGISStatResponse {
  features: Array<{
    attributes: Record<string, string | number | null>;
  }>;
  exceededTransferLimit?: boolean;
}

// Entrada mensual por embalse
export interface PromedioMensualEntry {
  año: number;
  mes: number;
  promedio_agua_actual: number;
}

// Entrada de promedio global por mes (agregado sobre todos los años)
export interface PromedioAnualPorMesEntry {
  mes: number;
  promedio_agua_actual: number;
}

// Estructura del JSON de salida mensual
export interface PromedioMensualOutput {
  metadata: {
    generatedAt: string;
    periodoInicio: string;
    periodoFin: string;
  };
  data: Record<string, PromedioMensualEntry[]>;
}

// Estructura del JSON de salida de promedio por mes (agregado sobre los 10 años)
export interface PromedioAnualPorMesOutput {
  metadata: {
    generatedAt: string;
    periodoInicio: string;
    periodoFin: string;
  };
  data: Record<string, PromedioAnualPorMesEntry[]>;
}
