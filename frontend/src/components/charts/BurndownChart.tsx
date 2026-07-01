import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card } from '../ui/Card.tsx';

interface BurndownChartProps {
  data: {
    day: string;
    ideal: number;
    actual?: number;
  }[];
}

export const BurndownChart: React.FC<BurndownChartProps> = ({ data }) => {
  return (
    <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
      <div className="flex flex-col">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Sprint Burndown Chart
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Ideal task hours burndown vs actual hours remaining
        </span>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 20, bottom: 20, left: -10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
            <XAxis
              dataKey="day"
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
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px',
                backdropFilter: 'blur(10px)',
              }}
            />
            <Legend
              verticalAlign="top"
              height={36}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', fontWeight: 500 }}
            />
            <Line
              type="monotone"
              name="Ideal Burndown"
              dataKey="ideal"
              stroke="#64748b"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
            />
            <Line
              type="monotone"
              name="Actual Remaining"
              dataKey="actual"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
