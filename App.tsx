import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StatsCards } from './components/StatsCards';
import { ChartsContainer } from './components/ChartsContainer';
import { OutageTable } from './components/OutageTable';
import { RecordModal } from './components/RecordModal';
import { ReportModal } from './components/ReportModal';
import { AdminDashboard } from './components/AdminDashboard';
import { OutageLog, AuditLog } from './types';
import { Megaphone, AlertTriangle, CheckCircle2 } from 'lucide-react';

// Enhanced Mock Data with Audit Logs and Severity
const MOCK_DATA: OutageLog[] = [
  { 
    id: '1', 
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    endTime: new Date(Date.now()).toISOString(),
    location: 'OPD (ผู้ป่วยนอก)', 
    cause: 'Switch/Hub เสีย', 
    durationMinutes: 45, 
    reporter: 'ช่างเทคนิค A', 
    status: 'Resolved', 
    severity: 'Major',
    impacts: ['HOSxP (ระบบรพ.)', 'VPN (การส่งข้อมูล)'],
    auditLogs: [
      { action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), user: 'พยาบาลสมศรี' },
      { action: 'Resolved', timestamp: new Date(Date.now()).toISOString(), user: 'ช่างเทคนิค A' }
    ],
    remarks: 'ทำการเปลี่ยน Switch ตัวสำรองใช้งานชั่วคราว'
  },
  { 
    id: '3', 
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    location: 'Server Room', 
    cause: 'ISP Down (Fiber Cut)', 
    durationMinutes: 120, 
    reporter: 'Admin', 
    status: 'Resolved', 
    severity: 'Critical',
    impacts: ['Internet (ใช้งานทั่วไป)', 'VPN (การส่งข้อมูล)', 'HOSxP (ระบบรพ.)'],
    auditLogs: [{ action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), user: 'System Monitor' }]
  },
  { 
    id: '4', 
    timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    // No endTime yet (Ongoing)
    location: 'IPD (ผู้ป่วยใน)', 
    cause: 'Access Point แฮงค์', 
    durationMinutes: 0, 
    reporter: 'พยาบาลจอย', 
    status: 'Investigating', 
    severity: 'Minor',
    impacts: ['Wi-Fi'],
    auditLogs: [{ action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), user: 'พยาบาลจอย' }]
  },
   { 
    id: '5', 
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 60 * 47.5).toISOString(),
    location: 'ห้องยา', 
    cause: 'สาย LAN ชำรุด', 
    durationMinutes: 30, 
    reporter: 'เภสัชกร', 
    status: 'Resolved', 
    severity: 'Major',
    impacts: ['HOSxP (ระบบรพ.)'],
    auditLogs: [{ action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), user: 'เภสัชกร' }]
  },
  { 
    id: '6', 
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 60 * 49.8).toISOString(),
    location: 'สำนักงานบริหาร', 
    cause: 'User Error', 
    durationMinutes: 12, 
    reporter: 'Admin', 
    status: 'Resolved', 
    severity: 'Minor',
    impacts: ['Internet (ใช้งานทั่วไป)'],
    auditLogs: [{ action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(), user: 'Admin' }]
  },
  { 
    id: '7', 
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 60 * 71).toISOString(),
    location: 'ER (ฉุกเฉิน)', 
    cause: 'Switch/Hub เสีย', 
    durationMinutes: 60, 
    reporter: 'เวรเปล', 
    status: 'Resolved', 
    severity: 'Critical',
    impacts: ['HOSxP (ระบบรพ.)', 'LIS/PACS (Lab/X-Ray)'],
    auditLogs: [{ action: 'Created', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), user: 'เวรเปล' }]
  }
];

const App: React.FC = () => {
  // Initialize with LocalStorage data if available, else Mock Data
  const [outages, setOutages] = useState<OutageLog[]>(() => {
    try {
      const savedData = localStorage.getItem('network_monitor_logs');
      return savedData ? JSON.parse(savedData) : MOCK_DATA;
    } catch (e) {
      console.error("Failed to load from local storage", e);
      return MOCK_DATA;
    }
  });

  // Save to LocalStorage whenever outages change
  useEffect(() => {
    try {
      localStorage.setItem('network_monitor_logs', JSON.stringify(outages));
    } catch (e) {
      console.error("Failed to save to local storage", e);
    }
  }, [outages]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  
  // Logic States for Editing/Viewing
  const [editingLog, setEditingLog] = useState<OutageLog | null>(null);
  const [viewingLog, setViewingLog] = useState<OutageLog | null>(null); // New: For Read-Only View
  
  const [showConfirmNew, setShowConfirmNew] = useState(false);
  
  // Navigation State
  const [currentView, setCurrentView] = useState('dashboard');

  // Request Notification Permission on Mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  // Function to Trigger Notification
  const triggerNotification = (log: Partial<OutageLog>) => {
    if ('Notification' in window && Notification.permission === 'granted' && log.severity === 'Critical') {
      try {
        new Notification(`🚨 แจ้งเตือนวิกฤต (Critical Alert)`, {
          body: `สถานที่: ${log.location}\nสาเหตุ: ${log.cause}\nผู้แจ้ง: ${log.reporter}`,
          icon: 'https://cdn-icons-png.flaticon.com/512/564/564619.png', // Generic alert icon URL or local asset
          tag: 'critical-outage',
          requireInteraction: true
        });
      } catch (e) {
        console.error("Notification failed", e);
      }
    }
  };

  // Derived Stats
  const totalOutages = outages.length;
  // Sum only resolved outages or ongoing? Usually only resolved duration counts for stats
  const totalDuration = outages.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const avgDuration = totalOutages > 0 ? totalDuration / totalOutages : 0;

  // Handle Edit Click
  const handleEditRecord = (log: OutageLog) => {
    // Logic: Pass the log to RecordModal. 
    // If it is Resolved/Locked, the RecordModal itself will handle the Admin Auth.
    setEditingLog(log);
    setIsModalOpen(true);
  };

  // Handle View Click
  const handleViewRecord = (log: OutageLog) => {
    setViewingLog(log);
    // Reuse the RecordModal but maybe add a prop or just check viewingLog state
  };

  // Handle New Click (Opens Confirm)
  const handleNewRecordClick = () => {
    setShowConfirmNew(true);
  };

  // Confirm New Record (Opens Modal)
  const handleConfirmNewRecord = () => {
    setShowConfirmNew(false);
    setEditingLog(null);
    setViewingLog(null);
    setIsModalOpen(true);
  };

  // Handle Save (Create or Update)
  const handleSaveRecord = (formData: Partial<OutageLog>) => {
    const timestampNow = new Date().toISOString();

    if (editingLog) {
      // UPDATE Existing
      setOutages(prev => prev.map(log => {
        if (log.id === editingLog.id) {
          return {
            ...log,
            ...formData,
            // Preserve ID and Original Timestamp if not changed
            id: log.id,
            // Use updated auditLogs from formData if present, otherwise fallback to existing
            auditLogs: formData.auditLogs || log.auditLogs
          };
        }
        return log;
      }));
    } else {
      // CREATE New
      const newAudit: AuditLog = {
        action: 'Created',
        timestamp: timestampNow,
        user: formData.reporter || 'Unknown',
        details: formData.remarks
      };

      const newRecord: OutageLog = {
        id: Date.now().toString(),
        timestamp: formData.timestamp!, // Required from form
        location: formData.location!,
        cause: formData.cause!,
        durationMinutes: 0, // Initial is 0
        reporter: formData.reporter!,
        status: formData.status || 'Investigating',
        severity: formData.severity || 'Major',
        impacts: formData.impacts || [],
        auditLogs: [newAudit],
        remarks: formData.remarks
      };
      setOutages([newRecord, ...outages]);
      
      // Trigger Notification for Critical Issues
      triggerNotification(newRecord);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sarabun">
      <Navbar 
        onOpenReport={() => setIsReportModalOpen(true)} 
        onNavigate={setCurrentView}
        currentView={currentView}
      />

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:hidden">
        
        {currentView === 'dashboard' ? (
          <>
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">ภาพรวมสถิติเครือข่าย</h2>
                <p className="text-slate-500 mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  ระบบทำงานปกติ | ข้อมูลย้อนหลัง 30 วัน
                </p>
              </div>
            </div>

            {/* Dashboard Stats */}
            <StatsCards totalOutages={totalOutages} avgDuration={avgDuration} />

            {/* Visualizations */}
            <ChartsContainer data={outages} />

            {/* Data Table */}
            <OutageTable 
              logs={outages} 
              onEdit={handleEditRecord} 
              onView={handleViewRecord} 
            />
            
            {/* Floating Action Button (FAB) */}
            <button 
              onClick={handleNewRecordClick}
              className="fixed bottom-6 right-6 z-40 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center gap-2 animate-in zoom-in duration-300"
            >
              <Megaphone size={24} />
              <span className="text-base">แจ้งเหตุขัดข้อง</span>
            </button>
          </>
        ) : (
          /* Admin View */
          <AdminDashboard />
        )}
        
      </main>

      {/* Modal Form (Shared for Create/Edit) */}
      <RecordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleSaveRecord}
        initialData={editingLog}
      />

      {/* View Details Modal (Reusing RecordModal in ReadOnly mode) */}
      {viewingLog && (
        <RecordModal
          isOpen={true}
          onClose={() => setViewingLog(null)}
          onSubmit={() => {}}
          initialData={viewingLog}
          isReadOnly={true}
        />
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        data={outages}
      />

      {/* Confirmation Dialog for New Record */}
      {showConfirmNew && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
            onClick={() => setShowConfirmNew(false)} 
          />
          <div className="bg-white rounded-xl shadow-xl p-6 relative z-10 max-w-sm w-full animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-4 text-orange-600 border-b border-orange-100 pb-3">
               <div className="bg-orange-100 p-2.5 rounded-full">
                  <AlertTriangle size={24} />
               </div>
               <h3 className="text-lg font-bold text-slate-800 leading-tight">ยืนยันการแจ้งเหตุ<br/><span className="text-xs font-normal text-slate-500">Confirm Incident Report</span></h3>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-3 mb-4 text-sm text-orange-800 border border-orange-100">
              <p className="font-semibold mb-2 flex items-center gap-1"><CheckCircle2 size={14}/> กรุณาตรวจสอบเบื้องต้น:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 text-slate-700">
                <li>เสียบปลั๊กไฟ/สาย LAN แน่นหนาแล้ว</li>
                <li>ไฟสถานะที่อุปกรณ์ยังติดอยู่</li>
                <li>ลอง Restart อุปกรณ์แล้ว 1 ครั้ง</li>
              </ul>
            </div>

            <p className="text-slate-600 mb-6 text-sm">
              หากตรวจสอบแล้วยังใช้งานไม่ได้ กดปุ่ม <strong>"ยืนยัน"</strong> เพื่อเปิดแบบฟอร์มแจ้งซ่อม
            </p>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowConfirmNew(false)} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleConfirmNewRecord} 
                className="px-4 py-2 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors"
              >
                ยืนยัน (เปิดฟอร์ม)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;