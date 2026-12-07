import type { SummaryMetric } from '../../types/finance';
import { SummaryCard } from './SummaryCard';

interface SummaryCardsGridProps {
  metrics: SummaryMetric[];
}

export function SummaryCardsGrid({ metrics }: SummaryCardsGridProps) {
  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => (
        <SummaryCard key={metric.id} metric={metric} />
      ))}
    </section>
  );
}
