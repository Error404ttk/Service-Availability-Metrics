import React, { useState, useEffect } from 'react';
import { X, Save, Clock, Activity, History, User, AlertTriangle, Camera, CheckCircle2, Eye, Lock, Unlock, Key } from 'lucide-react';
import { LOCATIONS, CAUSES, IMPACTS, OutageLog, AuditLog } from '../types';

interface RecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<OutageLog>) => void;
  initialData?: OutageLog | null;
  isReadOnly?: boolean;
}

export const RecordModal: React.FC<RecordModalProps> = ({ isOpen, onClose, onSubmit, initialData, isReadOnly = false }) => {
  // Mode Check
  const isEditing = !!initialData;

  const [location, setLocation] = useState(LOCATIONS[0]);
  const [cause, setCause] = useState(CAUSES[0]);
  
  // Time States
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [durationText, setDurationText] = useState('-');
  
  const [reporter, setReporter] = useState('');
  const [status, setStatus] = useState<OutageLog['status']>('Investigating');
  const [severity, setSeverity] = useState<OutageLog['severity']>('Major');
  const [remarks, setRemarks] = useState('');

  // Impact State
  const [selectedImpacts, setSelectedImpacts] = useState<string[]>([]);

  // Animation states
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Confirmation States
  const [showResolveConfirm, setShowResolveConfirm] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<Partial<OutageLog> | null>(null);

  // Lock States (for Resolved records)
  const [isLocked, setIsLocked] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');

  // Initialize form
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      requestAnimationFrame(() => setIsAnimating(true));

      // Reset internal confirmation state
      setShowResolveConfirm(false);
      setPendingFormData(null);
      setUnlockPassword('');

      if (initialData) {
        // Load Existing Data
        setLocation(initialData.location);
        setCause(initialData.cause);
        setStartTime(initialData.timestamp ? new Date(initialData.timestamp).toISOString().slice(0, 16) : '');
        setEndTime(initialData.endTime ? new Date(initialData.endTime).toISOString().slice(0, 16) : '');
        setReporter(isReadOnly ? (initialData.reporter || '') : ''); 
        setStatus(initialData.status);
        setSeverity(initialData.severity || 'Major');
        setSelectedImpacts(initialData.impacts || []);
        setRemarks(initialData.remarks || '');
        
        // Lock Logic: If Resolved and has duration (and not just viewing), lock it
        if (!isReadOnly && initialData.status === 'Resolved' && initialData.durationMinutes > 0) {
            setIsLocked(true);
        } else {
            setIsLocked(false);
        }

      } else {
        // Reset for New Entry
        const now = new Date();
        const localIso = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
        setStartTime(localIso);
        setEndTime('');
        setLocation(LOCATIONS[0]);
        setCause(CAUSES[0]);
        setReporter('');
        setStatus('Investigating');
        setSeverity('Major');
        setSelectedImpacts([]);
        setRemarks('');
        setIsLocked(false);
      }
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialData, isReadOnly]);

  // Calculate Duration
  useEffect(() => {
    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const diffMs = end.getTime() - start.getTime();

      if (diffMs > 0) {
        const diffMins = Math.floor(diffMs / 60000);
        const hrs = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        setDurationText(`${hrs} ชั่วโมง ${mins} นาที`);
      } else {
        setDurationText('เวลาไม่ถูกต้อง (End < Start)');
      }
    } else {
      setDurationText(isEditing && !endTime ? 'กำลังดำเนินการ...' : '-');
    }
  }, [startTime, endTime, isEditing]);

  const toggleImpact = (impact: string) => {
    if (isReadOnly || isLocked) return;
    setSelectedImpacts(prev => 
      prev.includes(impact) 
        ? prev.filter(i => i !== impact)
        : [...prev, impact]
    );
  };

  const handleUnlock = (e: React.FormEvent) => {
      e.preventDefault();
      if (unlockPassword === 'admin123') {
          setIsLocked(false);
      } else {
          alert('รหัสผ่านไม่ถูกต้อง (Hint: admin123)');
      }
  };

  if (!isVisible) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || isLocked) return;
    
    // Calculate duration only if end time is present
    let durationMinutes = 0;
    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      durationMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);

      if (durationMinutes <= 0) {
        alert("เวลาที่ใช้งานได้ ต้องหลังจาก เวลาที่เสีย");
        return;
      }
    }

    // Auto-update status to Resolved if End Time is provided
    let finalStatus = status;
    if (endTime && durationMinutes > 0) {
        finalStatus = 'Resolved';
    }

    // Handle Audit Logs - APPEND ONLY STRATEGY
    let updatedAuditLogs = initialData?.auditLogs || [];

    if (isEditing && initialData) {
      const actionType = finalStatus === 'Resolved' && initialData.status !== 'Resolved' ? 'Resolved' : 'Updated';
      
      const newAudit: AuditLog = {
        action: actionType,
        timestamp: new Date().toISOString(),
        user: reporter || 'Unknown',
        details: remarks !== initialData.remarks ? remarks : undefined
      };
      
      // Strict Append: Never modify previous logs
      updatedAuditLogs = [...updatedAuditLogs, newAudit];
    }

    const formData: Partial<OutageLog> = {
      timestamp: new Date(startTime).toISOString(),
      endTime: endTime ? new Date(endTime).toISOString() : undefined,
      location,
      cause,
      durationMinutes,
      reporter: reporter || 'Admin', 
      status: finalStatus,
      severity,
      impacts: selectedImpacts.length > 0 ? selectedImpacts : ['-'],
      remarks,
      auditLogs: updatedAuditLogs 
    };

    // Confirmation Logic: If resolving an existing ticket with history
    if (isEditing && initialData && initialData.status !== 'Resolved' && finalStatus === 'Resolved' && (initialData.auditLogs?.length || 0) > 0) {
      setPendingFormData(formData);
      setShowResolveConfirm(true);
      return;
    }

    onSubmit(formData);
    onClose();
  };

  const confirmResolution = () => {
    if (pendingFormData) {
      onSubmit(pendingFormData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className={`absolute inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity duration-500 ease-in-out ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <div 
        className={`bg-white rounded-2xl shadow-2xl w-full md:max-w-2xl overflow-hidden relative z-10 transform transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) ${
          isAnimating 
            ? 'opacity-100 translate-x-0 scale-100' 
            : 'opacity-0 translate-x-12 scale-95'
        }`}
        style={{ maxHeight: '95vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div className={`px-4 md:px-6 py-4 flex justify-between items-center sticky top-0 z-20 ${
          isReadOnly ? 'bg-slate-700' : isLocked ? 'bg-slate-500' : isEditing ? 'bg-blue-600' : 'bg-orange-500'
        }`}>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
              {isReadOnly ? (
                <><Eye size={24} /> รายละเอียดเหตุการณ์</>
              ) : isLocked ? (
                <><Lock size={24} /> แก้ไขข้อมูล (Locked)</>
              ) : isEditing ? (
                <><Activity size={24} /> อัปเดตสถานะ/ปิดงาน</>
              ) : (
                <><AlertTriangle size={24} /> แจ้งเหตุขัดข้อง (New Report)</>
              )}
            </h2>
            {initialData?.id && <p className="text-white/70 text-xs mt-1">Ref ID: {initialData.id}</p>}
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-5">
          
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">จุดที่เกิดเหตุ</label>
              <select 
                value={location} 
                onChange={(e) => setLocation(e.target.value)}
                disabled={isEditing || isReadOnly || isLocked} 
                className="w-full rounded-lg border-gray-300 bg-gray-50 border p-2.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">สาเหตุ</label>
              <select 
                value={cause} 
                onChange={(e) => setCause(e.target.value)}
                disabled={isReadOnly || isLocked}
                className="w-full rounded-lg border-gray-300 bg-gray-50 border p-2.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {CAUSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Severity & Image Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <AlertTriangle size={14} className="text-orange-500"/> ความรุนแรง (Severity)
              </label>
              <div className="flex flex-col gap-2">
                 <label className={`flex items-center gap-2 ${isReadOnly || isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                    <input type="radio" name="severity" value="Critical" checked={severity === 'Critical'} onChange={() => setSeverity('Critical')} disabled={isReadOnly || isLocked} className="text-red-600 focus:ring-red-500" />
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded font-semibold border border-red-200">Critical (วิกฤต/ER)</span>
                 </label>
                 <label className={`flex items-center gap-2 ${isReadOnly || isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                    <input type="radio" name="severity" value="Major" checked={severity === 'Major'} onChange={() => setSeverity('Major')} disabled={isReadOnly || isLocked} className="text-orange-600 focus:ring-orange-500" />
                    <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded font-semibold border border-orange-200">Major (ปานกลาง)</span>
                 </label>
                 <label className={`flex items-center gap-2 ${isReadOnly || isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                    <input type="radio" name="severity" value="Minor" checked={severity === 'Minor'} onChange={() => setSeverity('Minor')} disabled={isReadOnly || isLocked} className="text-gray-600 focus:ring-gray-500" />
                    <span className="text-xs bg-gray-100 text-gray-800 px-2 py-0.5 rounded font-semibold border border-gray-200">Minor (เล็กน้อย)</span>
                 </label>
              </div>
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Camera size={14} /> หลักฐาน/รูปภาพ
              </label>
              <div className={`border-2 border-dashed border-gray-300 rounded-lg h-24 flex flex-col items-center justify-center text-gray-400 transition-colors ${isReadOnly || isLocked ? 'bg-gray-50 cursor-not-allowed' : 'hover:bg-gray-50 hover:border-teal-400 cursor-pointer'}`}>
                <Camera size={20} />
                <span className="text-xs mt-1">{isReadOnly ? 'ไม่มีรูปภาพแนบ' : isLocked ? 'Locked' : 'คลิกเพื่ออัปโหลด'}</span>
              </div>
            </div>
          </div>

          {/* Time Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm mb-2 border-b border-slate-200 pb-2">
              <Clock size={16} />
              Timeline เหตุการณ์
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">เริ่มเสีย (Start)</label>
                <input 
                  type="datetime-local" 
                  required
                  value={startTime} 
                  onChange={(e) => setStartTime(e.target.value)}
                  disabled={isEditing || isReadOnly || isLocked} 
                  className="w-full rounded-lg border-gray-300 shadow-sm bg-white border p-2 text-sm disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
              
              {isEditing ? (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">ใช้งานได้ (End)</label>
                  <input 
                    type="datetime-local" 
                    value={endTime} 
                    onChange={(e) => setEndTime(e.target.value)}
                    disabled={isReadOnly || isLocked}
                    className="w-full rounded-lg border-green-300 shadow-sm focus:border-green-500 focus:ring-green-500 bg-white border p-2 text-sm disabled:bg-gray-100 disabled:border-gray-300"
                  />
                  {!isReadOnly && !isLocked && (
                    <div className="mt-1 text-right">
                      <button type="button" onClick={() => {
                        const now = new Date();
                        const localIso = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
                        setEndTime(localIso);
                      }} className="text-[10px] text-blue-600 hover:underline">
                        ใช้เวลาปัจจุบัน
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center border border-dashed border-gray-300 rounded-lg bg-gray-100 text-gray-400 text-xs">
                  ลงเวลาสิ้นสุดเมื่อปิดงาน
                </div>
              )}
            </div>

            {isEditing && (
              <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-xs text-gray-500 font-medium">ระยะเวลารวม</span>
                <span className={`text-sm font-bold ${durationText.includes('ไม่ถูกต้อง') ? 'text-red-500' : 'text-teal-700'}`}>
                  {durationText}
                </span>
              </div>
            )}
          </div>

          {/* Impact */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Activity size={16} className="text-red-500" />
              ผลกระทบ
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {IMPACTS.map((impact) => (
                <label key={impact} className={`flex items-center space-x-2 p-2 rounded border border-transparent ${
                    isReadOnly || isLocked ? 'cursor-default' : 'hover:bg-gray-50 hover:border-gray-200 cursor-pointer'
                }`}>
                  <input
                    type="checkbox"
                    checked={selectedImpacts.includes(impact)}
                    onChange={() => toggleImpact(impact)}
                    disabled={isReadOnly || isLocked}
                    className="w-4 h-4 text-teal-600 rounded disabled:text-gray-400"
                  />
                  <span className="text-sm text-gray-700">{impact}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Status & Reporter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value as any)}
                disabled={isReadOnly || isLocked}
                className="w-full rounded-lg border-gray-300 bg-gray-50 border p-2.5 disabled:bg-gray-100"
              >
                {!isEditing && <option value="Investigating">กำลังตรวจสอบ</option>}
                <option value="Resolved">แก้ไขแล้ว (ปิดงาน)</option>
                <option value="Pending">รออะไหล่/รอช่าง</option>
                <option value="Investigating">กำลังตรวจสอบ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isEditing ? 'ผู้บันทึก (ปิดงาน)' : 'ผู้แจ้งเหตุ'}
              </label>
              <input 
                type="text" 
                value={reporter} 
                onChange={(e) => setReporter(e.target.value)}
                required
                disabled={isReadOnly || isLocked}
                className="w-full rounded-lg border-gray-300 bg-white border p-2.5 disabled:bg-gray-100 disabled:text-gray-500"
                placeholder={isEditing ? "ชื่อช่าง/ผู้แก้ไข" : "ชื่อผู้แจ้ง"}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ (Remarks)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              disabled={isReadOnly || isLocked}
              className="w-full rounded-lg border-gray-300 bg-white border p-2.5 text-sm disabled:bg-gray-100 disabled:text-gray-500"
              rows={3}
              placeholder="รายละเอียดเพิ่มเติม..."
            />
          </div>

          {/* Audit Logs (History) */}
          {initialData && initialData.auditLogs && initialData.auditLogs.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-1">
                <History size={12} /> ประวัติการดำเนินการ (Audit Logs)
              </h4>
              <div className="space-y-3 max-h-32 overflow-y-auto pr-2">
                {initialData.auditLogs.map((log, idx) => (
                  <div key={idx} className="flex gap-3 text-xs">
                    <div className="min-w-[80px] text-gray-400">
                      {new Date(log.timestamp).toLocaleString('th-TH', { 
                        month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' 
                      })}
                    </div>
                    <div>
                      <span className={`font-semibold mr-2 ${
                        log.action === 'Resolved' ? 'text-green-600' : 
                        log.action === 'Created' ? 'text-orange-600' : 'text-blue-600'
                      }`}>
                        [{log.action}]
                      </span>
                      <span className="text-gray-700">{log.user}</span>
                      {log.details && <span className="text-gray-400 ml-1">({log.details})</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions & Unlock Panel */}
          <div className="pt-4 border-t mt-4">
            
            {/* ADMIN UNLOCK PANEL */}
            {isLocked && !isReadOnly && (
                <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 mb-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 mb-2 text-slate-700 font-semibold text-sm">
                        <Lock size={16} /> Locked Record (ปิดงานแล้ว)
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input 
                            type="password" 
                            value={unlockPassword}
                            onChange={(e) => setUnlockPassword(e.target.value)}
                            placeholder="Enter Admin Password (admin123)"
                            className="flex-1 rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                        />
                        <button 
                            type="button"
                            onClick={handleUnlock}
                            className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                        >
                            <Unlock size={16} /> Unlock
                        </button>
                    </div>
                </div>
            )}

            <div className="flex justify-end gap-3">
                <button 
                type="button" 
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                {isReadOnly ? 'ปิดหน้าต่าง' : 'ยกเลิก'}
                </button>
                
                {/* Save Button (Only show if not locked and not read-only) */}
                {!isReadOnly && !isLocked && (
                <button 
                    type="submit" 
                    className={`px-5 py-2.5 text-sm font-bold text-white rounded-lg shadow-md flex items-center gap-2 ${
                    isEditing ? 'bg-blue-600 hover:bg-blue-700' : 'bg-orange-500 hover:bg-orange-600'
                    }`}
                >
                    <Save size={18} />
                    {isEditing ? 'บันทึกการแก้ไข' : 'แจ้งเหตุ'}
                </button>
                )}
            </div>
          </div>
        </form>

        {/* Resolve Confirmation Overlay */}
        {showResolveConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
             <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full border border-gray-200">
                <div className="flex items-center gap-3 mb-4 text-green-600">
                  <div className="bg-green-100 p-2 rounded-full">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">ยืนยันการปิดงาน?</h3>
                </div>
                <p className="text-slate-600 text-sm mb-4">
                  คุณกำลังจะเปลี่ยนสถานะเป็น <strong>"Resolved"</strong> (แก้ไขแล้ว) โดยมีประวัติการดำเนินการก่อนหน้า
                </p>
                <div className="text-xs bg-gray-50 p-3 rounded text-gray-500 mb-6 border border-gray-100">
                  ตรวจสอบให้แน่ใจว่าปัญหาได้รับการแก้ไขอย่างสมบูรณ์แล้วก่อนที่จะปิด Ticket นี้
                </div>
                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => setShowResolveConfirm(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    กลับไปแก้ไข
                  </button>
                  <button 
                    onClick={confirmResolution}
                    className="px-4 py-2 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm"
                  >
                    ยืนยันปิดงาน
                  </button>
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};