import React, { useState } from 'react';
import { Activity, Menu, Settings, X, Shield } from 'lucide-react';

interface NavbarProps {
  onOpenReport?: () => void;
  onNavigate?: (view: string) => void;
  currentView?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenReport, onNavigate, currentView = 'dashboard' }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNavClick = (view: string) => {
    if (onNavigate) onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="bg-teal-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div 
            className="flex items-center gap-3 cursor-pointer" 
            onClick={() => handleNavClick('dashboard')}
          >
            <div className="bg-white p-1.5 rounded-full text-teal-700">
              <Activity size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-wide">Network Monitoring System</h1>
              <p className="text-[10px] text-teal-100 opacity-90 font-light">ระบบเฝ้าระวังและบันทึกสถิติเครือข่าย</p>
            </div>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={() => handleNavClick('dashboard')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'dashboard' ? 'bg-teal-800' : 'hover:bg-teal-600'
              }`}
            >
              Dashboard
            </button>
            <button 
              onClick={onOpenReport}
              className="hover:bg-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              รายงาน (Report)
            </button>
            <button 
              onClick={() => handleNavClick('admin')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                currentView === 'admin' ? 'bg-teal-800' : 'hover:bg-teal-600'
              }`}
              title="ตั้งค่า / ผู้ดูแลระบบ"
            >
              <Settings size={18} />
              <span>Admin</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 hover:bg-teal-600 rounded-md transition-colors"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-teal-800 border-t border-teal-600">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button 
              onClick={() => handleNavClick('dashboard')}
              className="bg-teal-900 text-white block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              Dashboard
            </button>
            <button 
              onClick={() => {
                if (onOpenReport) onOpenReport();
                setIsMobileMenuOpen(false);
              }}
              className="text-teal-100 hover:bg-teal-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              รายงาน (Report)
            </button>
            <button 
              onClick={() => handleNavClick('admin')}
              className="text-teal-100 hover:bg-teal-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium w-full text-left flex items-center gap-2"
            >
              <Settings size={18} /> ตั้งค่า / Admin
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};