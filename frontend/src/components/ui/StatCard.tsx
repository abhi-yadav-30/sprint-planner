import React from 'react';
import { Card } from './Card.tsx';
import { clsx } from 'clsx';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string | number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon?: React.ReactNode;
  description?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  description,
  className,
}) => {
  const isIncrease = changeType === 'increase';
  const isDecrease = changeType === 'decrease';

  return (
    <Card hover padding="md" className={clsx('flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30', className)}>
      <div className="flex justify-between items-start">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </span>
        {icon && (
          <div className="flex items-center justify-center p-2 rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-500 shadow-sm">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
          {value}
        </span>

        {change !== undefined && (
          <span
            className={clsx(
              'inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full border',
              isIncrease && 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/30 dark:border-emerald-800/30 dark:text-emerald-400',
              isDecrease && 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/30 dark:border-rose-800/30 dark:text-rose-400',
              changeType === 'neutral' && 'bg-gray-100 border-gray-200 text-gray-600 dark:bg-surface-800 dark:border-surface-700 dark:text-gray-400'
            )}
          >
            {isIncrease && <ArrowUpRight className="w-3.5 h-3.5" />}
            {isDecrease && <ArrowDownRight className="w-3.5 h-3.5" />}
            {change}
          </span>
        )}
      </div>

      {description && (
        <span className="text-xs text-gray-400 dark:text-gray-500 leading-normal">
          {description}
        </span>
      )}
    </Card>
  );
};
