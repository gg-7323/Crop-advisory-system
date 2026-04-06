import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { TrendingUp, Droplets, Thermometer, FlaskConical, Scale } from 'lucide-react';
import { Card } from './Card';

interface SoilHealthTrendsProps {
  data: any[];
}

export const SoilHealthTrends: React.FC<SoilHealthTrendsProps> = ({ data }) => {
  // Format data for the chart
  const chartData = [...data].reverse().map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pH: item.ph || 6.5,
    Nitrogen: item.nitrogen || 50,
    Phosphorus: item.phosphorus || 30,
    Potassium: item.potassium || 150,
    crop: item.cropName
  }));

  if (chartData.length === 0) {
    return (
      <Card className="p-8 text-center bg-zinc-50 border-dashed border-2">
        <TrendingUp className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-zinc-900 mb-2">No Soil Health Data Yet</h3>
        <p className="text-zinc-500 max-w-xs mx-auto">
          Log your crop rotations to start tracking soil health trends over time.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* pH Trend */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FlaskConical className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="font-bold text-gray-900">pH Level Trend</h3>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  domain={[4, 9]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  label={{ value: 'pH', angle: -90, position: 'insideLeft', offset: 10, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="pH" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* NPK Trend */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Droplets className="w-5 h-5 text-green-500" />
              </div>
              <h3 className="font-bold text-gray-900">NPK Nutrient Trends</h3>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  label={{ value: 'mg/kg', angle: -90, position: 'insideLeft', offset: 10, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Area 
                  type="monotone" 
                  dataKey="Nitrogen" 
                  stroke="#ef4444" 
                  fillOpacity={0.1} 
                  fill="#ef4444" 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="Phosphorus" 
                  stroke="#f59e0b" 
                  fillOpacity={0.1} 
                  fill="#f59e0b" 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="Potassium" 
                  stroke="#10b981" 
                  fillOpacity={0.1} 
                  fill="#10b981" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
