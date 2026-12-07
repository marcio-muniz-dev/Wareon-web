import { StatCard, type StatItem } from "./stat-card";

interface StatisticsProps {
  statistics: StatItem[];
}

export function Statistics({ statistics }: StatisticsProps) {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {statistics.map((stat) => (
        <StatCard key={stat.title} stat={stat} />
      ))}
    </section>
  );
}