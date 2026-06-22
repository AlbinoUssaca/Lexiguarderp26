import { cn, formatCurrency } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  change?: number;
  currency?: string;
  description?: string;
  color?: 'blue' | 'green' | 'red' | 'amber' | 'purple';
  isCurrency?: boolean;
}

const colors = {
  blue: { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600', text: 'text-blue-600' },
  green: { bg: 'bg-green-50', icon: 'bg-green-100 text-green-600', text: 'text-green-600' },
  red: { bg: 'bg-red-50', icon: 'bg-red-100 text-red-600', text: 'text-red-600' },
  amber: { bg: 'bg-amber-50', icon: 'bg-amber-100 text-amber-600', text: 'text-amber-600' },
  purple: { bg: 'bg-purple-50', icon: 'bg-purple-100 text-purple-600', text: 'text-purple-600' },
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  change,
  currency = 'MZN',
  description,
  color = 'blue',
  isCurrency = true,
}: StatsCardProps) {
  const c = colors[color];
  const isPositiveChange = (change || 0) >= 0;

  return (
    <div className={cn('bg-white border border-gray-200 rounded-2xl p-6 hover-lift', c.bg)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', c.icon)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mb-2">
        <p className="text-2xl font-bold text-gray-900">
          {isCurrency
            ? formatCurrency(typeof value === 'number' ? value : 0, currency)
            : value}
        </p>
      </div>

      {(change !== undefined || description) && (
        <div className="flex items-center gap-1.5">
          {change !== undefined && (
            <>
              {isPositiveChange ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className={cn('text-sm font-medium', isPositiveChange ? 'text-green-600' : 'text-red-600')}>
                {isPositiveChange ? '+' : ''}{change?.toFixed(1)}%
              </span>
            </>
          )}
          {description && (
            <span className="text-sm text-gray-500">{description}</span>
          )}
        </div>
      )}
    </div>
  );
}
