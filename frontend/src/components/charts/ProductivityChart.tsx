import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { Card } from '../ui/Card.tsx';

interface ProductivityChartProps {
  data: {
    metric: string;
    score: number; // 0 to 100
  }[];
}

export const ProductivityChart: React.FC<ProductivityChartProps> = ({ data }) => {
  return (
    <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
      <div className="flex flex-col">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Scrum Delivery Profile
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          AI multidimensional rating of delivery vectors
        </span>
      </div>

      <div className="h-80 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="#475569" opacity={0.15} />
            <PolarAngleAxis
              dataKey="metric"
              stroke="#64748b"
              fontSize={10}
              fontWeight={500}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              stroke="#64748b"
              fontSize={9}
              tickCount={6}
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
            <Radar
              name="Team Profile"
              dataKey="score"
              stroke="#6366f1"
              fill="#6366f1"
              fillOpacity={0.25}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
