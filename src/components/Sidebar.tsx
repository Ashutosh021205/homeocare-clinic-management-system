import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Clock, 
  Calculator,
  Database,
  BarChart3, 
  Pill, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  Moon,
  Sun,
  Flame,
  FileClock,
  Edit2,
  Check,
  X
} from 'lucide-react';
import { User } from '../types.js';
import { api } from '../services/api.js';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onUpdateUser: (updatedUser: User) => void;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
  lowStockCount: number;
  upcomingFollowUpsCount: number;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onUpdateUser,
  onLogout,
  darkMode,
  setDarkMode,
  lowStockCount,
  upcomingFollowUpsCount
}: SidebarProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedName, setEditedName] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSave = async () => {
    if (!editedName.trim()) {
      setError('Name cannot be empty');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      const response = await api.updateProfile(editedName.trim());
      if (response && response.user) {
        onUpdateUser(response.user);
        setIsEditing(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update name');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedName(user?.fullName || '');
    setIsEditing(false);
    setError('');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients Directory', icon: Users },
    { id: 'appointments', label: 'Clinic Calendar', icon: Calendar },
    { id: 'followups', label: 'Follow-ups due', icon: Clock, badge: upcomingFollowUpsCount },
    { id: 'inventory', label: 'Medicine Stock', icon: Pill, badge: lowStockCount, badgeType: 'alert' },
    { id: 'reports', label: 'Analytics & Backups', icon: BarChart3 }
  ];

  return (
    <aside className={`w-64 h-full flex flex-col border-r transition-colors duration-200 ${
      darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
    }`}>
      {/* Clinic Header Brand */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-teal-500 flex items-center justify-center shadow-lg shadow-teal-500/20 text-white">
          <Flame size={22} className="animate-pulse text-white fill-white/20" />
        </div>
        <div>
          <h1 className="font-bold tracking-tight text-lg text-teal-600 dark:text-teal-400">HomeoCare</h1>
          <span className="text-xs text-slate-500 dark:text-slate-400">Clinic Management</span>
        </div>
      </div>

      {/* Staff profile context card */}
      {user && (
        <div className={`mx-4 mt-6 p-4 rounded-xl border flex gap-3 items-center ${
          darkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-100'
        }`}>
          <div className="h-9 w-9 rounded-full bg-teal-100 dark:bg-teal-950 flex items-center justify-center text-teal-600 font-bold text-sm shrink-0">
            {user.fullName.split(' ').pop()?.charAt(0) || user.fullName.charAt(0)}
          </div>
          
          {isEditing ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                    else if (e.key === 'Escape') handleCancel();
                  }}
                  disabled={isSaving}
                  className="w-full text-xs font-semibold px-2 py-1 rounded border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  autoFocus
                />
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  title="Save"
                  className="p-1 rounded hover:bg-teal-100 dark:hover:bg-teal-900 text-teal-600 dark:text-teal-400 cursor-pointer shrink-0"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  title="Cancel"
                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
              {error && <p className="text-[10px] text-rose-500 truncate mt-1">{error}</p>}
            </div>
          ) : (
            <div className="truncate flex-1 group/name relative min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h4 
                  onDoubleClick={() => {
                    setEditedName(user.fullName);
                    setIsEditing(true);
                    setError('');
                  }}
                  className="text-sm font-semibold truncate leading-tight flex-1 cursor-pointer hover:text-teal-550"
                  title="Double click to edit name"
                >
                  {user.fullName}
                </h4>
                <button
                  onClick={() => {
                    setEditedName(user.fullName);
                    setIsEditing(true);
                    setError('');
                  }}
                  className="opacity-0 group-hover/name:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-550 dark:hover:text-slate-300 transition-opacity cursor-pointer duration-150 shrink-0"
                  title="Edit name"
                >
                  <Edit2 size={11} />
                </button>
              </div>
              <div className="flex items-center gap-1 mt-1 text-[10px] font-medium uppercase text-teal-500 dark:text-teal-400">
                <ShieldCheck size={10} />
                {user.role}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Sidebar Buttons */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full group px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/10'
                  : darkMode
                    ? 'hover:bg-slate-800 text-slate-450 hover:text-white'
                    : 'hover:bg-slate-50 text-slate-600 hover:text-teal-600'
              }`}
            >
              <Icon size={18} className={`transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-teal-500'
              }`} />
              <span className="flex-1 text-left">{item.label}</span>
              
              {/* Badge for Alerts / Status Counts */}
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  isActive 
                    ? 'bg-white/30 text-white' 
                    : item.badgeType === 'alert'
                      ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
                      : 'bg-teal-100 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400'
                }`}>
                  {item.badge}
                </span>
              )}
              
              <ChevronRight size={14} className={`opacity-0 group-hover:opacity-100 ml-auto transition-all ${
                isActive ? 'opacity-100 translate-x-1 text-white' : 'text-slate-400'
              }`} />
            </button>
          );
        })}
      </nav>

      {/* Footer System Preferences & Logout */}
      <div className={`p-4 border-t flex flex-col gap-3 ${
        darkMode ? 'border-slate-800' : 'border-slate-150'
      }`}>
        {/* Dark Mode toggle button */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`w-full py-2 px-3 rounded-lg flex items-center justify-between text-xs font-semibold border transition-all ${
            darkMode 
              ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700 text-slate-300' 
              : 'bg-slate-50 hover:bg-slate-100 border-slate-150 text-slate-600'
          }`}
        >
          <span className="flex items-center gap-2">
            {darkMode ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-indigo-500" />}
            {darkMode ? 'Light Theme' : 'Eye-protect Dark'}
          </span>
          <div className={`w-7 h-4 rounded-full p-0.5 transition-colors ${darkMode ? 'bg-teal-500' : 'bg-slate-300'}`}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${darkMode ? 'translate-x-3' : ''}`} />
          </div>
        </button>

        {/* Exit Session Button */}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
        >
          <LogOut size={18} />
          <span>Exit Session</span>
        </button>
      </div>
    </aside>
  );
}
