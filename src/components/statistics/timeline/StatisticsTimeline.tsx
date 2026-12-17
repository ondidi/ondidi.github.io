
"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";

import statisticsService, {
  AnnualHistoryItem,
} from "@/services/statistics.service";

import styles from "./StatisticsTimeline.module.css";

type Metric =
  | "distance"
  | "rides"
  | "hours"
  | "elevation"
  | "calories";

const metrics: {
  value: Metric;
  label: string;
  unit: string;
}[] = [
  { value: "distance", label: "KM - Percorrido", unit: "km" },
  { value: "rides", label: "Pedaladas", unit: "" },
  { value: "hours", label: "Horas em movimento", unit: "h" },
  { value: "elevation", label: "Altimetria", unit: "m" },
  { value: "calories", label: "Calorias", unit: "kcal" },
];

const metricFields: Record<Metric, keyof AnnualHistoryItem> = {
  distance: "distance",
  rides: "rides",
  hours: "hours",
  elevation: "elevation",
  calories: "calories",
};

function formatValue(value: number, metric: Metric) {
  const formatted = Math.round(value).toLocaleString("pt-BR");

  if (metric === "distance") {
    return `${formatted} km`;
  }

  if (metric === "hours") {
    return `${formatted} h`;
  }

  if (metric === "elevation") {
    return `${formatted} m`;
  }

  if (metric === "calories") {
    return `${formatted} kcal`;
  }

  return formatted;
}

export default function StatisticsTimeline() {
  const [metric, setMetric] = useState<Metric>("distance");
  const [history, setHistory] = useState<AnnualHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showTopFive, setShowTopFive] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        setLoading(true);
        setError(false);

        const data = await statisticsService.getAnnualHistory();

        if (active) {
          setHistory(data);
        }
      } catch (err) {
        console.error("Erro ao carregar timeline:", err);

        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  const selectedField = metricFields[metric];
  const displayedHistory = showTopFive
  ? [...history]
      .sort((a, b) => b.distance - a.distance)
      .slice(0, 5)
  : history;

  const maxValue = Math.max(
    0,
    ...displayedHistory.map((item) =>
      Number(showTopFive ? item.distance : item[selectedField])
    )
  );

  const selectedMetric = metrics.find(
    (item) => item.value === metric
  );

  return (
    <section className={styles.container}>
      <header className={styles.header}>
  <div className={styles.title}>
    <CalendarDays size={20} />
    <h2>{showTopFive ? "TOP 5 — ANOS MAIS PEDALADOS" : "TIMELINE POR ANO"}</h2>
  </div>

  <div className={styles.controls}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setShowTopFive(!showTopFive)}
      >
        {showTopFive ? "Todos os anos" : "Top 5"}
      </button>

      {!showTopFive && (
        <div className={styles.selector}>
          <select
            value={metric}
            onChange={(event) =>
              setMetric(event.target.value as Metric)
            }
            aria-label="Indicador da timeline"
          >
            {metrics.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </div>
      )}
    </div>
  </header>

      {loading ? (
        <p>Carregando histórico...</p>
      ) : error ? (
        <p>Não foi possível carregar o histórico.</p>
      ) : (
        <div className={styles.list}>
          {displayedHistory.map((item, index) => {
            const value = Number(
              showTopFive ? item.distance : item[selectedField]
            );
            const width =
              maxValue > 0 ? (value / maxValue) * 100 : 0;

            return (
              <div className={styles.row} key={item.year}>
                <span className={styles.year}>
                  {item.year}
                </span>

                <div className={styles.track}>
                  <div
                    className={styles.bar}
                    style={{ width: `${width}%` }}
                  />
                </div>

                <span className={styles.value}>
                  {formatValue(value, showTopFive ? "distance" : metric)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
