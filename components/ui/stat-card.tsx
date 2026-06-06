import { Badge } from "./badge";
import { Card } from "./card";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  badge?: string;
};

export function StatCard({ label, value, detail, badge }: StatCardProps) {
  return (
    <Card className="min-h-36">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#69736c]">{label}</p>
          <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
        </div>
        {badge ? <Badge tone="green">{badge}</Badge> : null}
      </div>
      <p className="mt-4 text-sm leading-6 text-[#5d665f]">{detail}</p>
    </Card>
  );
}
