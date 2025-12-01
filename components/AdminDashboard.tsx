import React, { useState } from 'react';
import { Users, Database, Settings, Shield, Plus, Trash2, Edit, Save, AlertOctagon, AlertTriangle } from 'lucide-react';
import { LOCATIONS as INITIAL_LOCATIONS, CAUSES as INITIAL_CAUSES } from '../types';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'master' | 'settings'>('users');

  // Interactive State for Users
  const [users, setUsers] = useState([
    { id: 1, name: 'Admin User', role: 'Administrator', department: 'IT Center', status: 'Active' },
    { id: 2, name: 'พยาบาลสมศรี', role: 'User', department: 'OPD', status: 'Active' },
    { id: 3, name: 'ช่างเทคนิค A', role: 'Staff', department: 'IT Support', status: 'Active' },
    { id: 4, name: 'เวรเปล B', role: 'User', department: 'ER', status: 'Inactive' },
  ]);

  // Interactive State for Master Data
  const [locations, setLocations] = useState<string[]>(INITIAL_LOCATIONS);
  const [causes, setCauses] = useState<string[]>(INITIAL_CAUSES);

  // Mock Settings
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    emailAlerts: true,
    autoBackup: true,
    allowGuestReport: false
  });

  // State for Custom Confirmation Modal
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // --- Handlers for Users ---
  const handleAddUser = () => {
    const name = prompt("กรุณากรอกชื่อ-นามสกุลผู้ใช้งาน:");
    if (name) {
      const newUser = {
        id: users.length + 1,
        name,
        role: 'User',
        department: 'General',
        status: 'Active'
      };
      setUsers([...users, newUser]);
    }
  };

  const handleDeleteUser = (id: number) => {
    if (confirm("คุณต้องการลบผู้ใช้งานนี้ใช่หรือไม่?")) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  // --- Handlers for Master Data ---
  const handleAddLocation = () => {
    const loc = prompt("กรุณากรอกชื่อสถานที่ใหม่:");
    if (loc && !locations.includes(loc)) {
      setLocations([...locations, loc]);
    }
  };

  const handleDeleteLocation = (loc: string) => {
    if (confirm(`ต้องการลบสถานที่ "${loc}" หรือไม่?`)) {
      setLocations(locations.filter(l => l !== loc));
    }
  };

  const handleAddCause = () => {
    const cause = prompt("กรุณากรอกสาเหตุปัญหาใหม่:");
    if (cause && !causes.includes(cause)) {
      setCauses([...causes, cause]);
    }
  };

  const handleDeleteCause = (cause: string) => {
    if (confirm(`ต้องการลบสาเหตุ "${cause}" หรือไม่?`)) {
      setCauses(causes.filter(c => c !== cause));
    }
  };

  // --- Handlers for Settings ---
  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveSettings = () => {
    // Mock save action
    alert("บันทึกการตั้งค่าระบบเรียบร้อยแล้ว");
  };

  const handleFactoryResetClick = () => {
    setShowResetConfirm(true);
  };

  const performFactoryReset = () => {
    localStorage.removeItem('network_monitor_logs');
    window.location.reload();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 relative">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Shield className="text-teal-600" size={28} />
            ผู้ดูแลระบบ (Administrator)
          </h2>
          <p className="text-slate-500 text-sm mt-1">จัดการผู้ใช้งาน, ข้อมูลพื้นฐาน และการตั้งค่าระบบ</p>
        </div>
        <div className="flex gap-2 text-sm text-slate-400">
           Last Login: {new Date().toLocaleString('th-TH')}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit overflow-x-auto">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'users' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Users size={16} /> จัดการผู้ใช้งาน
          </div>
        </button>
        <button
          onClick={() => setActiveTab('master')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'master' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Database size={16} /> ข้อมูลพื้นฐาน
          </div>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'settings' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Settings size={16} /> ตั้งค่าระบบ
          </div>
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 min-h-[500px]">
        
        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-slate-700">รายชื่อผู้ใช้งานในระบบ</h3>
              <button 
                onClick={handleAddUser}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 flex items-center gap-2 transition-colors"
              >
                <Plus size={16} /> เพิ่มผู้ใช้งาน
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-3">ID</th>
                    <th className="px-6 py-3">ชื่อ-นามสกุล</th>
                    <th className="px-6 py-3">แผนก</th>
                    <th className="px-6 py-3">สิทธิ์ (Role)</th>
                    <th className="px-6 py-3">สถานะ</th>
                    <th className="px-6 py-3 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-500">#{user.id.toString().padStart(3, '0')}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                      <td className="px-6 py-4 text-gray-600">{user.department}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          user.role === 'Administrator' ? 'bg-purple-100 text-purple-700' : 
                          user.role === 'Staff' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`flex items-center gap-1.5 text-xs font-medium ${
                          user.status === 'Active' ? 'text-green-600' : 'text-slate-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1.5 text-slate-400 hover:text-blue-600 rounded bg-slate-50 hover:bg-blue-50">
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded bg-slate-50 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                     <tr><td colSpan={6} className="text-center py-8 text-gray-400">ไม่มีข้อมูลผู้ใช้งาน</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MASTER DATA TAB */}
        {activeTab === 'master' && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Locations */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2">
                  <Database size={16} className="text-teal-500"/> รายชื่อสถานที่ (Locations)
                </h4>
                <button 
                  onClick={handleAddLocation}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded transition-colors"
                >
                  + เพิ่ม
                </button>
              </div>
              <ul className="border rounded-lg divide-y divide-slate-100 text-sm max-h-[400px] overflow-y-auto">
                {locations.map((loc, idx) => (
                  <li key={idx} className="px-4 py-3 flex justify-between items-center hover:bg-slate-50 group">
                    <span className="text-slate-700">{loc}</span>
                    <button 
                      onClick={() => handleDeleteLocation(loc)}
                      className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Causes */}
            <div>
              <div className="flex justify-between items-center mb-4">
                 <h4 className="font-bold text-slate-700 flex items-center gap-2">
                  <Database size={16} className="text-orange-500"/> สาเหตุปัญหา (Causes)
                </h4>
                <button 
                  onClick={handleAddCause}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded transition-colors"
                >
                  + เพิ่ม
                </button>
              </div>
              <ul className="border rounded-lg divide-y divide-slate-100 text-sm max-h-[400px] overflow-y-auto">
                {causes.map((cause, idx) => (
                  <li key={idx} className="px-4 py-3 flex justify-between items-center hover:bg-slate-50 group">
                    <span className="text-slate-700">{cause}</span>
                    <button 
                       onClick={() => handleDeleteCause(cause)}
                       className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="p-6 max-w-2xl">
            <h3 className="font-bold text-lg text-slate-700 mb-6">การตั้งค่าระบบทั่วไป</h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-slate-800">เปิดใช้งานโหมดปรับปรุง (Maintenance Mode)</div>
                  <div className="text-xs text-slate-500 mt-1">ปิดการเข้าถึงสำหรับผู้ใช้งานทั่วไป อนุญาตเฉพาะ Admin</div>
                </div>
                <button 
                  onClick={() => toggleSetting('maintenanceMode')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.maintenanceMode ? 'bg-teal-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition transition-transform ${settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-slate-800">แจ้งเตือนผ่าน Email (Email Alerts)</div>
                  <div className="text-xs text-slate-500 mt-1">ส่งอีเมลถึง Admin เมื่อมีเหตุการณ์ความรุนแรง Critical</div>
                </div>
                 <button 
                  onClick={() => toggleSetting('emailAlerts')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.emailAlerts ? 'bg-teal-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition transition-transform ${settings.emailAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

               <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-slate-800">สำรองข้อมูลอัตโนมัติ (Auto Backup)</div>
                  <div className="text-xs text-slate-500 mt-1">สำรองข้อมูล Log ทุกๆ 24 ชั่วโมง</div>
                </div>
                 <button 
                  onClick={() => toggleSetting('autoBackup')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.autoBackup ? 'bg-teal-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition transition-transform ${settings.autoBackup ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

               <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-slate-800">อนุญาต Guest แจ้งเหตุ</div>
                  <div className="text-xs text-slate-500 mt-1">ให้ผู้ใช้งานที่ไม่ได้ Login สามารถกดแจ้งเหตุได้</div>
                </div>
                 <button 
                  onClick={() => toggleSetting('allowGuestReport')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.allowGuestReport ? 'bg-teal-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition transition-transform ${settings.allowGuestReport ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            <div className="mt-8 flex justify-between items-center">
              <button 
                onClick={handleFactoryResetClick}
                className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-red-200 transition-colors"
              >
                <AlertOctagon size={18} /> ล้างข้อมูลทั้งหมด (Factory Reset)
              </button>

              <button 
                onClick={handleSaveSettings}
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-sm transition-colors"
              >
                <Save size={18} /> บันทึกการตั้งค่า
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Factory Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
            onClick={() => setShowResetConfirm(false)}
          />
          <div className="bg-white rounded-xl shadow-2xl p-6 relative z-10 max-w-sm w-full animate-in fade-in zoom-in duration-200 border-2 border-red-100">
            <div className="flex flex-col items-center text-center mb-4">
               <div className="bg-red-100 p-4 rounded-full mb-3 text-red-600">
                  <AlertTriangle size={32} />
               </div>
               <h3 className="text-xl font-bold text-slate-800">ยืนยันการล้างข้อมูล?</h3>
               <p className="text-sm text-slate-500 mt-1">Factory Reset Confirmation</p>
            </div>
            
            <div className="bg-red-50 rounded-lg p-3 mb-6 text-sm text-red-800 border border-red-100">
              <p className="font-semibold text-center">คำเตือน!</p>
              <p className="mt-1 text-center">
                การกระทำนี้จะลบข้อมูล Logs และการตั้งค่าทั้งหมดที่คุณบันทึกไว้ในเครื่องนี้ (LocalStorage) อย่างถาวร ไม่สามารถกู้คืนได้
              </p>
            </div>

            <div className="flex justify-between gap-3">
              <button 
                onClick={() => setShowResetConfirm(false)} 
                className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
              >
                ยกเลิก
              </button>
              <button 
                onClick={performFactoryReset} 
                className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
              >
                ยืนยัน (ลบข้อมูล)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};