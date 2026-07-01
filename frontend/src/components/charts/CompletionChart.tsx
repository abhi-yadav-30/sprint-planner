import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card } from '../ui/Card.tsx';

interface CompletionChartProps {
  data: {
    sprintName: string;
    rate: number; // e.g. 85 for 85%
  }[];
}

export const CompletionChart: React.FC<CompletionChartProps> = ({ data }) => {
  const chartData = data.map((item) => ({
    ...item,
    formattedRate: Math.round(item.rate),
  }));

  return (
    <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
      <div className="flex flex-col">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Sprint Completion Rates
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Percentage of committed story points successfully delivered
        </span>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 20, bottom: 20, left: -10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
            <XAxis
              dataKey="sprintName"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(v) => [`${v}%`, 'Completion Rate']}
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px',
                backdropFilter: 'blur(10px)',
              }}
            />
            <Bar
              name="Completion Rate"
              dataKey="formattedRate"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              opacity={0.8}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
