import React from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Label,
} from 'recharts';
import { Card } from '../ui/Card.tsx';

interface EstimationAccuracyChartProps {
  data: {
    taskTitle: string;
    estimated: number;
    actual: number;
  }[];
}

export const EstimationAccuracyChart: React.FC<EstimationAccuracyChartProps> = ({
  data,
}) => {
  return (
    <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
      <div className="flex flex-col">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Estimation Accuracy Map
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Scatter analysis matching estimated hours against actual time taken
        </span>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 25, right: 25, bottom: 25, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
            <XAxis
              type="number"
              dataKey="estimated"
              name="Estimated"
              unit="h"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            >
              <Label value="Estimated Time (Hours)" offset={-15} position="insideBottom" fill="#64748b" fontSize={11} />
            </XAxis>
            <YAxis
              type="number"
              dataKey="actual"
              name="Actual"
              unit="h"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            >
              <Label value="Actual Time (Hours)" angle={-90} position="insideLeft" offset={0} fill="#64748b" fontSize={11} />
            </YAxis>
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px',
                backdropFilter: 'blur(10px)',
              }}
              formatter={(value, name) => [value, name === 'estimated' ? 'Estimated' : 'Actual']}
            />
            <Scatter name="Tasks" data={data} fill="#818cf8" opacity={0.8} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
