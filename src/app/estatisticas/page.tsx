import PageLayout from "@/components/layout/PageLayout";
import StatisticsYear from "@/components/statistics/year/StatisticsYear";
import StatisticsTimeline from "@/components/statistics/timeline/StatisticsTimeline";

import {
  StatisticsCover,
  StatisticsToday,
  StatisticsPerformance,
} from "@/components/statistics";

import styles from "./page.module.css";

export default function EstatisticasPage() {
  return (
    <PageLayout>
      <StatisticsCover />

      <div className={styles.todayRow}>
        <StatisticsToday />
        <StatisticsPerformance />
        <StatisticsYear />
        <StatisticsTimeline />
    </div>
    </PageLayout>
  );
}