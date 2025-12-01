import React from 'react';
import { Wifi, AlertTriangle, MapPin, ServerCrash, TrendingUp } from 'lucide-react';
import { StatCardProps } from '../types';

const Card: React.FC<StatCardProps> = ({ title, value, subtitle, trend, trendDirection, icon, colorClass }) => (
  <div className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${colorClass} transition-transform hover:-translate-y-1`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-3xl font-bold text-slate-700 mt-2">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg bg-opacity-10 ${colorClass.replace('border-', 'bg-').replace('500', '100')}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { className: `w-6 h-6 ${colorClass.replace('border-', 'text-')}` })}
      </div>
    </div>
    <div className="mt-4 flex items-center text-xs">
      {trend && (
        <span className={`font-medium ${trendDirection === 'up' ? 'text-green-600' : 'text-red-500'} mr-2`}>
          {trendDirection === 'up' ? '↑' : '↓'} {trend}
        </span>
      )}
      <span className="text-slate-400">{subtitle}</span>
    </div>
  </div>
);

interface DashboardStatsProps {
  totalOutages: number;
  avgDuration: number;
}

export const StatsCards: React.FC<DashboardStatsProps> = ({ totalOutages, avgDuration }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
      <Card
        title="Uptime เฉลี่ย"
        value="99.2%"
        subtitle="เป้าหมาย > 99.0%"
        trend="0.5%"
        trendDirection="up"
        icon={<Wifi />}
        colorClass="border-teal-500"
      />
      <Card
        title="แนวโน้ม Uptime"
        value="+0.8%"
        subtitle="เปรียบเทียบกับเดือนที่แล้ว"
        trend="ดีขึ้น"
        trendDirection="up"
        icon={<TrendingUp />}
        colorClass="border-green-500"
      />
      <Card
        title="จำนวนครั้งที่ล่ม"
        value={totalOutages}
        subtitle="ในรอบ 30 วัน"
        trend="2 ครั้ง"
        trendDirection="down"
        icon={<AlertTriangle />}
        colorClass="border-orange-500"
      />
      <Card
        title="จุดที่มีปัญหาบ่อย"
        value="OPD"
        subtitle="Switch L2 ชั้น 1"
        icon={<MapPin />}
        colorClass="border-blue-500"
      />
      <Card
        title="เฉลี่ยเวลาแก้ไข"
        value={`${Math.round(avgDuration)} นาที`}
        subtitle="ต่อเหตุการณ์"
        icon={<ServerCrash />}
        colorClass="border-purple-500"
      />
    </div>
  );
};