import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line
} from 'recharts';
import { OutageLog } from '../types';

interface ChartsContainerProps {
  data: OutageLog[];
}

const COLORS = ['#0d9488', '#f97316', '#3b82f6', '#94a3b8', '#a855f7', '#ef4444'];

export const ChartsContainer: React.FC<ChartsContainerProps> = ({ data }) => {

  // Process Data for Bar Chart (Downtime by Location)
  const locationData = React.useMemo(() => {
    const map = new Map<string, number>();
    data.forEach(log => {
      const current = map.get(log.location) || 0;
      map.set(log.location, current + log.durationMinutes);
    });
    return Array.from(map.entries()).map(([name, minutes]) => ({ name, minutes }));
  }, [data]);

  // Process Data for Pie Chart (Causes)
  const causeData = React.useMemo(() => {
    const map = new Map<string, number>();
    data.forEach(log => {
      const current = map.get(log.cause) || 0;
      map.set(log.cause, current + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [data]);

  // Calculate Real Trend Data (Last 7 Days)
  const trendData = React.useMemo(() => {
    const result = [];
    const today = new Date();
    
    // Iterate backwards for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      // Reset time to compare dates properly
      d.setHours(0, 0, 0, 0);
      
      const dayLabel = d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' });
      
      // Filter logs for this specific day
      const dayLogs = data.filter(log => {
        const logDate = new Date(log.timestamp);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === d.getTime();
      });

      result.push({
        day: dayLabel,
        duration: dayLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0),
        count: dayLogs.length
      });
    }
    return result;
  }, [data]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 min-w-0">
      {/* Bar Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-w-0">
        <h3 className="text-lg font-bold text-slate-700 mb-6 border-b pb-2 flex items-center">
          <span className="w-2 h-8 bg-teal-500 rounded mr-3"></span>
          สถิติระยะเวลาล่มแยกตามแผนก (นาที)
        </h3>
        <div className="h-72 w-full" style={{ width: '100%', height: '288px' }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={locationData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{fill: '#f0fdfa'}}
              />
              <Bar dataKey="minutes" fill="#0d9488" radius={[0, 4, 4, 0]} name="นาที" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-w-0">
        <h3 className="text-lg font-bold text-slate-700 mb-6 border-b pb-2 flex items-center">
          <span className="w-2 h-8 bg-orange-500 rounded mr-3"></span>
          สัดส่วนสาเหตุของปัญหา
        </h3>
        {/* Fixed: Removed flex justify-center items-center to prevent ResponsiveContainer width calculation issues */}
        <div className="h-72 w-full relative" style={{ width: '100%', height: '288px' }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={causeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {causeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart - Full Width - Updated to Real Data */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2 min-w-0">
        <h3 className="text-lg font-bold text-slate-700 mb-6 border-b pb-2 flex items-center">
          <span className="w-2 h-8 bg-blue-500 rounded mr-3"></span>
          สถิติการล่มย้อนหลัง 7 วัน
        </h3>
        <div className="h-64 w-full" style={{ width: '100%', height: '256px' }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} />
              
              {/* Left Axis: Duration */}
              <YAxis 
                yAxisId="left" 
                orientation="left" 
                stroke="#0d9488" 
                label={{ value: 'ระยะเวลารวม (นาที)', angle: -90, position: 'insideLeft' }} 
              />
              
              {/* Right Axis: Frequency */}
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke="#f97316" 
                allowDecimals={false}
                label={{ value: 'จำนวนครั้ง', angle: 90, position: 'insideRight' }} 
              />
              
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
              <Legend />
              
              <Line 
                yAxisId="left" 
                type="monotone" 
                dataKey="duration" 
                stroke="#0d9488" 
                strokeWidth={3} 
                activeDot={{ r: 8 }} 
                name="ระยะเวลารวม (นาที)" 
              />
              <Line 
                yAxisId="right" 
                type="step" 
                dataKey="count" 
                stroke="#f97316" 
                strokeDasharray="5 5" 
                strokeWidth={2}
                name="จำนวนครั้งที่เกิดเหตุ" 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};