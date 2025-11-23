'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
}

export default function StatsCard({ title, value, subtitle, trend, icon }: StatsCardProps) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-1">{title}</h3>
          <div className="flex items-baseline gap-2">
            {icon && <span className="text-2xl">{icon}</span>}
            <span className="text-3xl font-bold text-white">{value}</span>
          </div>
          {subtitle && (
            <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
      </div>
      {trend && (
        <div className={`text-sm flex items-center gap-1 ${
          trend.isPositive ? 'text-green-400' : 'text-red-400'
        }`}>
          <span>{trend.isPositive ? '↑' : '↓'}</span>
          <span>{trend.value}</span>
        </div>
      )}
    </div>
  );
}

