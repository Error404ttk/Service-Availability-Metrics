import React, { useState, useEffect, useMemo } from 'react';
import { X, FileText, Download, Printer, Calendar, Search, AlertTriangle } from 'lucide-react';
import { OutageLog } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: OutageLog[];
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, data }) => {
  // Date state defaults: Last 30 days to Today
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Animation states
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Confirmation state
  const [showExportConfirm, setShowExportConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      requestAnimationFrame(() => setIsAnimating(true));
    } else {
      setIsAnimating(false);
      // Reduce timeout to match new duration (300ms)
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filter Data
  const filteredData = useMemo(() => {
    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);

    return data.filter(item => {
      const itemTime = new Date(item.timestamp).getTime();
      return itemTime >= start && itemTime <= end;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [data, startDate, endDate]);

  // Calculate Summary
  const summary = useMemo(() => {
    const totalCount = filteredData.length;
    const totalDuration = filteredData.reduce((acc, curr) => acc + curr.durationMinutes, 0);
    const avgDuration = totalCount > 0 ? (totalDuration / totalCount).toFixed(1) : '0';
    return { totalCount, totalDuration, avgDuration };
  }, [filteredData]);

  // CSV Export Logic
  const performExport = () => {
    // Added Remarks to the header
    const header = ['ID', 'Date/Time', 'Location', 'Cause', 'Impacts', 'Duration (Min)', 'Reporter', 'Status', 'Remarks'];
    const rows = filteredData.map(log => [
      log.id,
      `"${new Date(log.timestamp).toLocaleString('th-TH')}"`,
      `"${log.location}"`,
      `"${log.cause}"`,
      `"${log.impacts?.join(', ') || '-'}"`,
      log.durationMinutes,
      `"${log.reporter}"`,
      `"${log.status}"`,
      `"${log.remarks || '-'}"` // Added remarks field
    ]);

    const csvContent = [
      header.join(','), 
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Add BOM for Excel to read Thai correctly
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `network_report_${startDate}_to_${endDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowExportConfirm(false);
  };

  const handleExportClick = () => {
    setShowExportConfirm(true);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0 print:block print:inset-0 print:static">
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity duration-300 ease-in-out print:hidden ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Modal Content */}
      <div 
        className={`bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden relative z-10 transform transition-all duration-300 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col max-h-[90vh] print:max-h-none print:h-auto print:max-w-none print:w-full print:shadow-none print:rounded-none print:overflow-visible ${
          isAnimating 
            ? 'opacity-100 translate-y-0 scale-100' 
            : 'opacity-0 translate-y-4 scale-95'
        }`}
      >
        {/* Header */}
        <div className="bg-teal-700 px-6 py-4 flex justify-between items-center print:bg-white print:text-black print:border-b-2 print:border-teal-700">
          <div className="flex items-center gap-3">
            <div className="bg-teal-600 p-2 rounded-lg print:hidden">
              <FileText className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white print:text-teal-900">ระบบออกรายงาน (Report Generation)</h2>
              <p className="text-teal-100 text-sm print:text-slate-500">สรุปข้อมูลสถิติเครือข่ายขัดข้อง</p>
            </div>
          </div>
          <button onClick={onClose} className="text-teal-100 hover:text-white transition-colors print:hidden">
            <X size={24} />
          </button>
        </div>

        {/* Filters & Actions - Hidden in Print */}
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 items-end justify-between print:hidden">
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Calendar size={14} /> ตั้งแต่วันที่
              </label>
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-lg border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 text-sm p-2 border"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Calendar size={14} /> ถึงวันที่
              </label>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-lg border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 text-sm p-2 border"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium flex items-center gap-2 text-sm shadow-sm transition-colors"
            >
              <Printer size={16} /> พิมพ์
            </button>
            <button 
              onClick={handleExportClick}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium flex items-center gap-2 text-sm shadow-md transition-colors"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* Scrollable Content - Unlocked in Print */}
        <div className="flex-1 overflow-y-auto p-6 print:overflow-visible print:p-8 print:h-auto print:block">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 print:grid-cols-3 print:gap-6">
            <div className="bg-teal-50 p-4 rounded-xl border border-teal-100 print:bg-white print:border-slate-300 print:border">
              <div className="text-sm text-teal-600 font-medium print:text-black">เหตุการณ์ทั้งหมด</div>
              <div className="text-2xl font-bold text-teal-800 print:text-black">{summary.totalCount} <span className="text-sm font-normal">ครั้ง</span></div>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 print:bg-white print:border-slate-300 print:border">
              <div className="text-sm text-orange-600 font-medium print:text-black">เวลารวมที่ล่ม</div>
              <div className="text-2xl font-bold text-orange-800 print:text-black">{summary.totalDuration} <span className="text-sm font-normal">นาที</span></div>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 print:bg-white print:border-slate-300 print:border">
              <div className="text-sm text-blue-600 font-medium print:text-black">เฉลี่ยต่อครั้ง</div>
              <div className="text-2xl font-bold text-blue-800 print:text-black">{summary.avgDuration} <span className="text-sm font-normal">นาที</span></div>
            </div>
          </div>

          {/* Table */}
          <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2 print:text-black print:mb-4">
            <Search size={18} className="text-slate-400 print:hidden" />
            รายการที่พบ (Preview)
          </h3>
          <div className="border rounded-lg overflow-hidden print:border-slate-300 print:rounded-none">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 uppercase text-xs font-semibold print:bg-gray-100 print:text-black print:border-b print:border-slate-300">
                <tr>
                  <th className="px-4 py-3">วัน/เวลา</th>
                  <th className="px-4 py-3">สถานที่</th>
                  <th className="px-4 py-3">สาเหตุ</th>
                  <th className="px-4 py-3">ผลกระทบ</th>
                  <th className="px-4 py-3 text-right">นาที</th>
                  <th className="px-4 py-3 whitespace-nowrap">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 print:divide-slate-200">
                {filteredData.length > 0 ? (
                  filteredData.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-slate-600 print:text-black">
                        {new Date(log.timestamp).toLocaleString('th-TH')}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 print:text-black">{log.location}</td>
                      <td className="px-4 py-3 text-slate-600 print:text-black">{log.cause}</td>
                      <td className="px-4 py-3 text-slate-600 print:text-black">{log.impacts?.join(', ') || '-'}</td>
                      <td className="px-4 py-3 text-right text-slate-600 print:text-black">{log.durationMinutes}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium print:bg-transparent print:text-black print:border print:border-gray-300 ${
                           log.status === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      ไม่พบข้อมูลในช่วงเวลาที่เลือก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="mt-4 text-xs text-slate-400 text-right print:block hidden print:text-black">
            พิมพ์เมื่อ: {new Date().toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog Overlay */}
      {showExportConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 print:hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowExportConfirm(false)} />
          <div className="bg-white rounded-xl shadow-xl p-6 relative z-10 max-w-sm w-full animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-4 text-orange-600">
               <div className="bg-orange-100 p-2 rounded-full">
                  <AlertTriangle size={24} />
               </div>
               <h3 className="text-lg font-bold text-slate-800">ยืนยันการส่งออกข้อมูล</h3>
            </div>
            <p className="text-slate-600 mb-6 text-sm">
              คุณต้องการดาวน์โหลดรายงาน <strong>{filteredData.length} รายการ</strong> เป็นไฟล์ CSV ใช่หรือไม่?
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowExportConfirm(false)} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                ยกเลิก
              </button>
              <button 
                onClick={performExport} 
                className="px-4 py-2 text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition-colors"
              >
                ยืนยัน (Download)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};