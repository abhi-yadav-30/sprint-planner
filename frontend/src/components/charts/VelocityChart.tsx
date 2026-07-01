import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card } from '../ui/Card.tsx';

interface VelocityChartProps {
  data: {
    sprintName: string;
    planned: number;
    completed: number;
  }[];
  predictedVelocity?: number;
}

export const VelocityChart: React.FC<VelocityChartProps> = ({
  data,
  predictedVelocity,
}) => {
  const chartData = data.map((item) => ({
    ...item,
    prediction: predictedVelocity,
  }));

  return (
    <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
      <div className="flex flex-col">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Sprint Velocity History
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Planned vs actual story points completed per sprint
        </span>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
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
            <Bar
              name="Planned Story Points"
              dataKey="planned"
              fill="#818cf8"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              opacity={0.8}
            />
            <Line
              type="monotone"
              name="Completed Story Points"
              dataKey="completed"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 1 }}
              activeDot={{ r: 6 }}
            />
            {predictedVelocity !== undefined && (
              <Line
                type="monotone"
                name="AI Predicted Velocity"
                dataKey="prediction"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
