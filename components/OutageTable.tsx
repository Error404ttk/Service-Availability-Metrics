import React, { useState, useMemo } from 'react';
import { OutageLog } from '../types';
import { Clock, MapPin, User, AlertCircle, Edit3, Search, ChevronLeft, ChevronRight, Filter, Timer, Eye, Lock } from 'lucide-react';

interface OutageTableProps {
  logs: OutageLog[];
  onEdit?: (log: OutageLog) => void;
  onView?: (log: OutageLog) => void;
}

const ITEMS_PER_PAGE = 5;

export const OutageTable: React.FC<OutageTableProps> = ({ logs, onEdit, onView }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter Data
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.cause.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.reporter.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSeverity = severityFilter === 'All' || log.severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [logs, searchTerm, severityFilter]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentLogs = filteredLogs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const severityColor = (severity?: string) => {
    switch(severity) {
      case 'Critical': return 'bg-red-500';
      case 'Major': return 'bg-orange-400';
      case 'Minor': return 'bg-slate-400';
      default: return 'bg-slate-400';
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100 text-green-700 border border-green-200';
      case 'Investigating':
        return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Resolved': return 'แก้ไขแล้ว';
      case 'Investigating': return 'กำลังตรวจสอบ';
      case 'Pending': return 'รออะไหล่/ช่าง';
      default: return status;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
      {/* Header & Tools */}
      <div className="px-6 py-4 border-b border-gray-100 bg-teal-50 flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="font-bold text-teal-900 flex items-center gap-2">
           <Clock size={20} className="text-teal-600"/> บันทึกเหตุการณ์ (Logs)
        </h3>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Severity Filter */}
          <div className="relative w-full sm:w-auto">
             <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-500">
               <Filter size={14} />
             </div>
             <select
               value={severityFilter}
               onChange={(e) => {
                 setSeverityFilter(e.target.value);
                 setCurrentPage(1);
               }}
               className="w-full sm:w-40 pl-9 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white appearance-none cursor-pointer"
             >
               <option value="All">ระดับความรุนแรง (ทั้งหมด)</option>
               <option value="Critical">Critical (วิกฤต)</option>
               <option value="Major">Major (ปานกลาง)</option>
               <option value="Minor">Minor (เล็กน้อย)</option>
             </select>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="ค้นหา (สถานที่, สาเหตุ, ผู้แจ้ง)..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
            />
          </div>
          
          <span className="hidden lg:inline-block text-xs text-teal-600 bg-white px-3 py-1.5 rounded-full shadow-sm whitespace-nowrap">
            ทั้งหมด {filteredLogs.length} รายการ
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50/50">
            <tr>
              <th className="px-4 py-3 text-center w-12 whitespace-nowrap">ระดับ</th>
              <th className="px-4 py-3 whitespace-nowrap">วัน/เวลาแจ้ง</th>
              <th className="px-4 py-3 whitespace-nowrap">จุดที่เกิดเหตุ</th>
              <th className="px-4 py-3 whitespace-nowrap">สาเหตุ</th>
              <th className="px-4 py-3 whitespace-nowrap">ผลกระทบ</th>
              <th className="px-4 py-3 text-center whitespace-nowrap">ระยะเวลา (นาที)</th>
              <th className="px-4 py-3 whitespace-nowrap">ผู้ดำเนินการ</th>
              <th className="px-4 py-3 text-center whitespace-nowrap">สถานะ</th>
              <th className="px-4 py-3 text-center whitespace-nowrap">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {currentLogs.map((log) => {
              const isOngoing = !log.endTime;
              // Check if resolved and locked (has duration)
              const isLocked = log.status === 'Resolved' && log.durationMinutes > 0;
              
              return (
                <tr key={log.id} className={`transition-colors ${isOngoing ? 'bg-red-50/40 border-l-4 border-l-red-400' : 'bg-white hover:bg-teal-50/30'}`}>
                  <td className="px-4 py-4 text-center whitespace-nowrap">
                    <div className="flex justify-center tooltip-container group relative">
                        <span className={`w-3 h-3 rounded-full ${severityColor(log.severity)} ${isOngoing && 'animate-pulse'}`}></span>
                        {/* Simple Tooltip for Severity */}
                        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          {log.severity || 'Normal'}
                        </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-medium text-gray-900 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('th-TH', { 
                      year: '2-digit', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      {log.location}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="flex items-center gap-2">
                      <AlertCircle size={14} className="text-orange-400" />
                      {log.cause}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {log.impacts?.map((impact, idx) => (
                        <span key={idx} className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-[10px] border border-red-100 whitespace-nowrap">
                          {impact}
                        </span>
                      )) || <span className="text-slate-300">-</span>}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center font-semibold text-slate-700 whitespace-nowrap">
                    {log.endTime ? (
                      <span>{log.durationMinutes}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 animate-pulse text-xs font-bold bg-red-100 px-2 py-1 rounded-full whitespace-nowrap">
                        <Timer size={12} /> ยังไม่ระบุ
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-slate-400" />
                      {log.reporter}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusStyle(log.status)}`}>
                      {getStatusLabel(log.status)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onView && onView(log)}
                        className="p-1.5 rounded transition-colors text-slate-500 hover:text-teal-600 hover:bg-teal-50"
                        title="ดูรายละเอียด"
                      >
                         <Eye size={16} />
                      </button>
                      
                      <button 
                        onClick={() => onEdit && onEdit(log)}
                        className={`p-1.5 rounded transition-colors ${
                          isOngoing 
                            ? 'text-blue-600 bg-blue-100 hover:bg-blue-200' 
                            : isLocked 
                              ? 'text-slate-400 hover:text-red-500 hover:bg-red-50' 
                              : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title={isLocked ? "ล็อกการแก้ไข (ต้องใช้รหัส Admin)" : "แก้ไข / อัปเดตงาน"}
                      >
                        {isLocked ? <Lock size={16} /> : <Edit3 size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {currentLogs.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                   {searchTerm || severityFilter !== 'All' ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูลการบันทึก'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            แสดง {startIndex + 1} ถึง {Math.min(startIndex + ITEMS_PER_PAGE, filteredLogs.length)} จาก {filteredLogs.length} รายการ
          </div>
          <div className="flex gap-1">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
               <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-7 h-7 text-xs rounded font-medium ${
                  currentPage === page 
                  ? 'bg-teal-600 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-200'
                }`}
               >
                 {page}
               </button>
            ))}
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};