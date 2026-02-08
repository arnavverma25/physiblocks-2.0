import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { SimulationDataPoint } from '../types';

interface ChartsProps {
  data: SimulationDataPoint[];
}

export const Charts: React.FC<ChartsProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-64">
      {/* Kinematics Chart */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Displacement vs Time</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="t" label={{ value: 't (s)', position: 'insideBottomRight', offset: -5 }} tick={{fontSize: 10}} />
              <YAxis tick={{fontSize: 10}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#64748b' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line type="monotone" dataKey="x" stroke="#0070d2" strokeWidth={2} dot={false} name="x(t)" />
              <Line type="monotone" dataKey="y" stroke="#3FA34D" strokeWidth={2} dot={false} name="y(t)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Energy Chart */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Energy vs Time</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="t" label={{ value: 't (s)', position: 'insideBottomRight', offset: -5 }} tick={{fontSize: 10}} />
              <YAxis tick={{fontSize: 10}} />
              <Tooltip 
                 contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line type="monotone" dataKey="ke" stroke="#f3741f" strokeWidth={2} dot={false} name="Kinetic (J)" />
              <Line type="monotone" dataKey="pe" stroke="#0070d2" strokeWidth={2} dot={false} name="Potential (J)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
