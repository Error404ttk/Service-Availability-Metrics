import React from 'react';

export interface AuditLog {
  timestamp: string;
  action: 'Created' | 'Updated' | 'Resolved';
  user: string;
  details?: string;
}

export interface OutageLog {
  id: string;
  timestamp: string; // Start Time
  endTime?: string;  // End Time (Optional until resolved)
  location: string;
  cause: string;
  /** The duration of the outage in minutes */
  durationMinutes: number;
  reporter: string;
  status: 'Resolved' | 'Pending' | 'Investigating';
  severity: 'Critical' | 'Major' | 'Minor'; // Added Severity Level
  /** List of impacted services/systems */
  impacts: string[];
  auditLogs?: AuditLog[];
  remarks?: string;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
  icon: React.ReactNode;
  colorClass: string;
}

export const LOCATIONS = [
  'OPD (ผู้ป่วยนอก)',
  'IPD (ผู้ป่วยใน)',
  'ER (ฉุกเฉิน)',
  'ห้องยา',
  'ห้องบัตร',
  'สำนักงานบริหาร',
  'ทันตกรรม',
  'Server Room'
];

export const CAUSES = [
  'ISP Down (Fiber Cut)',
  'Switch/Hub เสีย',
  'Access Point แฮงค์',
  'สาย LAN ชำรุด',
  'ไฟดับ/ไฟตก',
  'User Error'
];

export const IMPACTS = [
  'HOSxP (ระบบรพ.)',
  'VPN (การส่งข้อมูล)',
  'Internet (ใช้งานทั่วไป)',
  'Wi-Fi',
  'LIS/PACS (Lab/X-Ray)'
];