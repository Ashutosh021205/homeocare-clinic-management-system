import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Clock, Calendar, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Patient, Appointment } from '../types.js';
import { api } from '../services/api.js';

interface HeaderProps {
  title: string;
  onSelectPatient: (patientId: string) => void;
  lowStockCount: number;
  appointmentsTodayCount: number;
  darkMode: boolean;
}

export default function Header({ title, onSelectPatient, lowStockCount, appointmentsTodayCount, darkMode }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Search logic
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const patients = await api.getPatients(searchQuery);
        setSearchResults(patients.slice(0, 5));
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 150);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResultClick = (patientId: string) => {
    onSelectPatient(patientId);
    setSearchQuery('');
    setShowResults(false);
  };

  return (
    <header className={`h-16 px-6 border-b flex items-center justify-between sticky top-0 z-40 transition-colors ${
      darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* Tab Title */}
      <div>
        <h2 className="font-bold text-xl tracking-tight capitalize text-slate-800 dark:text-slate-100">{title}</h2>
      </div>

      {/* Global Interactive Search Input */}
      <div className="relative w-96 flex-1 max-w-md mx-6" ref={dropdownRef}>
        <div className={`relative flex items-center rounded-xl border px-3 py-1.5 transition-all text-sm ${
          darkMode 
            ? 'bg-slate-800 border-slate-700 text-slate-100 focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500/20' 
            : 'bg-slate-50 border-slate-200 text-slate-850 focus-within:bg-white focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500/20'
        }`}>
          <Search size={16} className="text-slate-400 mr-2" />
          <input
            type="text"
            placeholder="Search by name, phone or Patient ID..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            className="bg-transparent focus:outline-none w-full text-xs font-medium"
          />
        </div>

        {/* Dynamic drop-down search results modal */}
        {showResults && searchResults.length > 0 && (
          <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl shadow-xl border overflow-hidden max-h-80 overflow-y-auto ${
            darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-8s0'
          }`}>
            <div className="p-2 border-b border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Instant Patient Suggestions
            </div>
            {searchResults.map((p) => (
              <button
                key={p.patient_id}
                onClick={() => handleResultClick(p.patient_id)}
                className={`w-full px-4 py-2 text-left flex justify-between items-center text-xs transition-colors border-b last:border-0 ${
                  darkMode 
                    ? 'hover:bg-slate-750 border-slate-700' 
                    : 'hover:bg-slate-50 border-slate-100'
                }`}
              >
                <div>
                  <div className="font-semibold">{p.full_name}</div>
                  <div className="text-[10px] text-slate-400">{p.phone}</div>
                </div>
                <span className="font-mono text-[10px] bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 font-bold px-2 py-0.5 rounded-full">
                  {p.patient_id}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Alarm Alerts & System Notification Center */}
      <div className="relative flex items-center gap-4" ref={notifRef}>
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className={`h-9 w-9 rounded-xl border flex items-center justify-center relative transition-colors ${
            darkMode ? 'bg-slate-800/40 border-slate-800 text-slate-200 hover:bg-slate-800' : 'bg-slate-50 hover:bg-slate-150 border-slate-150 text-slate-700'
          }`}
        >
          <Bell size={18} />
          {(lowStockCount > 0 || appointmentsTodayCount > 0) && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-500 animate-ping" />
          )}
        </button>

        {showNotifications && (
          <div className={`absolute right-0 top-full mt-2 w-80 rounded-xl shadow-2xl border overflow-hidden ${
            darkMode ? 'bg-slate-850 border-slate-850 text-slate-100' : 'bg-white border-slate-150 text-slate-800'
          }`}>
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h4 className="font-bold text-sm">System Notification Center</h4>
              <span className="text-[10px] bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full">Updates Ready</span>
            </div>
            
            <div className="p-2 space-y-1">
              {appointmentsTodayCount > 0 ? (
                <div className={`p-3 rounded-lg flex gap-3 text-xs ${
                  darkMode ? 'bg-slate-800/60' : 'bg-teal-50/50 text-teal-950'
                }`}>
                  <Calendar size={16} className="text-teal-500 shrink-0" />
                  <div>
                    <p className="font-medium">Appointments Scheduled</p>
                    <p className="text-[10px] text-slate-400 mt-1">There are {appointmentsTodayCount} patients scheduled for consultations today.</p>
                  </div>
                </div>
              ) : null}

              {lowStockCount > 0 ? (
                <div className={`p-3 rounded-lg flex gap-3 text-xs ${
                  darkMode ? 'bg-slate-800/60' : 'bg-amber-50/50 text-amber-950'
                }`}>
                  <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                  <div>
                    <p className="font-medium">Low Medicine Inventory</p>
                    <p className="text-[10px] text-slate-400 mt-1">{lowStockCount} remedies are currently below the critical reorder level!</p>
                  </div>
                </div>
              ) : null}

              {appointmentsTodayCount === 0 && lowStockCount === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  <ShieldAlert className="mx-auto mb-2 text-slate-300" size={24} />
                  All clinic lines are clear and secure.
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
