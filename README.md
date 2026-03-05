# Estadistica ArcGIS - Embalses de España

Herramienta que consulta la API de ArcGIS del Ministerio para obtener datos históricos de nivel de agua de los embalses de España y genera estadísticas agregadas.

## Qué hace

Consulta el servicio [Embalses_Total de ArcGIS](https://services-eu1.arcgis.com/RvnYk1PBUJ9rrAuT/arcgis/rest/services/Embalses_Total/FeatureServer/0) para el periodo **marzo 2016 – marzo 2026** (~10 años) y genera dos ficheros JSON:

### promedio-diez-por-mes.json

Promedio mensual de `agua_actual` por embalse, para cada mes individual del periodo.

```json
{
  "data": {
    "Aceña": [
      { "año": 2016, "mes": 3, "promedio_agua_actual": 15.2 },
      { "año": 2016, "mes": 4, "promedio_agua_actual": 18.75 }
    ]
  }
}
```

### promedio-anual-por-mes.json

Promedio de cada mes del año (enero a diciembre) agregado sobre los ~10 años. Útil para ver la estacionalidad típica de cada embalse.

```json
{
  "data": {
    "Aceña": [
      { "mes": 1, "promedio_agua_actual": 14.01 },
      { "mes": 2, "promedio_agua_actual": 15.75 },
      { "mes": 12, "promedio_agua_actual": 12.93 }
    ]
  }
}
```

## Requisitos

- Node.js >= 18

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

El proceso tarda varios minutos ya que realiza ~121 consultas a la API (una por cada mes del periodo) con pausas entre ellas para no saturar el servicio.

Al finalizar genera los dos ficheros JSON en la raíz del proyecto.

## Upsert a MongoDB

Se incluyen dos ficheros `.mql` con los datos inline, listos para copiar y ejecutar en MongoDB Compass o Atlas:

- `upsert-promedio-anual-por-mes.mql` → colección `embalsesPromedioHistoricoPorMeses`
- `upsert-promedio-diez-por-mes.mql` → colección `embalsesPromedioHistoricoDiezAnios`

Ambos usan la base de datos `embalse-info` y hacen upsert por nombre de embalse.
