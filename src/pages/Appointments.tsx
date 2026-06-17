import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { Appointment, Patient } from '../types.js';
import { 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight,
  User,
  PlusCircle,
  X
} from 'lucide-react';

interface AppointmentsProps {
  darkMode: boolean;
  onRefreshBadge: () => void;
}

export default function Appointments({ darkMode, onRefreshBadge }: AppointmentsProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  // Calendar States
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);

  // New Appointment Form Fields
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [apptDate, setApptDate] = useState(new Date().toISOString().split('T')[0]);
  const [apptTime, setApptTime] = useState('10:00');
  const [purpose, setPurpose] = useState('');

  const fetchCalendarDetails = async () => {
    try {
      setLoading(true);
      const [appts, pats] = await Promise.all([
        api.getAppointments(),
        api.getPatients()
      ]);
      setAppointments(appts);
      setPatients(pats);
      onRefreshBadge(); // Synchronise badge counts
    } catch (err) {
      console.error("Calendar fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarDetails();
  }, []);

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      alert("Please select an enrolled patient.");
      return;
    }

    const payload = {
      patient_id: selectedPatientId,
      patient_name: '', // Will lookup backend
      appointment_date: apptDate,
      appointment_time: apptTime,
      purpose,
      status: 'Scheduled' as const
    };

    try {
      await api.createAppointment(payload);
      setShowModal(false);
      
      // Clear values
      setSelectedPatientId('');
      setPurpose('');

      fetchCalendarDetails();
    } catch (err) {
      alert("Failed to schedule appointment slot.");
    }
  };

  const handleStatusChange = async (id: string, newStatus: 'Scheduled' | 'Completed' | 'Cancelled') => {
    try {
      await api.updateAppointment(id, { status: newStatus });
      setAppointments(prev => prev.map(a => 
        a.appointment_id === id ? { ...a, status: newStatus } : a
      ));
      onRefreshBadge();
    } catch (err) {
      console.error("Status adjustment error:", err);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (confirm("Remove this calendar appointment reservation?")) {
      try {
        await api.deleteAppointment(id);
        fetchCalendarDetails();
      } catch (err) {
        alert("Failed to remove appointment.");
      }
    }
  };

  // Helper calendar date calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  // Calculations for dates of month grid
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const calendarDays: Array<{ dateStr: string; dayNum: number; isPadding: boolean }> = [];

  // Padding days from previous month
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarDays.push({
      dateStr: '',
      dayNum: prevMonthDays - i,
      isPadding: true
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    calendarDays.push({
      dateStr: formattedDate,
      dayNum: i,
      isPadding: false
    });
  }

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Header Block */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Clinic Calendar Appointments</h1>
          <p className="text-slate-400 text-xs mt-1">Plan practice availability, configure patient booking slots, and review calendar reservations.</p>
        </div>
        <div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold text-xs transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
          >
            <PlusCircle size={14} />
            <span>Schedule Slot Reservation</span>
          </button>
        </div>
      </section>

      {/* Main Grid: Calendar View vs Right-side Appointments list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Dynamic Calendar Grid */}
        <div className={`p-5 rounded-3xl border lg:col-span-2 ${
          darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150 text-slate-800 shadow-sm'
        }`}>
          {/* Calendar Header Navigator */}
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <Calendar size={16} className="text-teal-500" />
              <span>{monthNames[month]} {year}</span>
            </h3>
            <div className="flex gap-1.5">
              <button 
                onClick={handlePrevMonth}
                className="p-1 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-205 dark:border-slate-700"
              >
                <ChevronLeft size={14} />
              </button>
              <button 
                onClick={handleNextMonth}
                className="p-1 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-205 dark:border-slate-700"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Weekdays names heading */}
          <div className="grid grid-cols-7 gap-1 text-center py-2 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-50 dark:border-slate-800 mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Month grid days cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              const apptsThisDay = appointments.filter(a => a.appointment_date === day.dateStr);
              return (
                <div 
                  key={i} 
                  className={`min-h-[70px] p-2.5 rounded-xl border flex flex-col justify-between transition-colors ${
                    day.isPadding 
                      ? 'bg-slate-50/20 text-slate-300 dark:text-slate-750 border-transparent'
                      : darkMode ? 'bg-slate-850 border-slate-800/80 hover:bg-slate-800 text-white' : 'bg-slate-50/50 border-slate-100 dark:border-slate-800/20 hover:bg-slate-100/40 text-slate-800'
                  }`}
                >
                  <span className={`text-[10px] font-bold ${
                    new Date().toISOString().split('T')[0] === day.dateStr 
                      ? 'bg-teal-500 text-white rounded-full h-5 w-5 flex items-center justify-center font-bold shadow-md shadow-teal-500/10' 
                      : ''
                  }`}>{day.dayNum}</span>

                  <div className="space-y-0.5 mt-2">
                    {apptsThisDay.slice(0, 2).map((a, idx) => (
                      <span 
                        key={idx}
                        title={`${a.patient_name} (${a.appointment_time}) - ${a.status}`}
                        className={`text-[8px] px-1.5 py-0.5 rounded font-black block truncate ${
                          a.status === 'Completed' 
                            ? 'bg-teal-100 hover:bg-teal-200 text-teal-700' 
                            : a.status === 'Cancelled'
                              ? 'bg-rose-105 text-rose-600'
                              : 'bg-sky-100 hover:bg-sky-200 text-sky-700'
                        }`}
                      >
                        {a.patient_name.split(' ')[0]}
                      </span>
                    ))}
                    {apptsThisDay.length > 2 && (
                      <span className="text-[7.5px] font-bold text-slate-400 text-center block mt-0.5">
                        +{apptsThisDay.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Ordered Appointments List */}
        <div className={`p-5 rounded-3xl border flex flex-col ${
          darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-805 shadow-sm'
        }`}>
          <h3 className="font-extrabold text-sm pb-3 border-b mb-4 flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
            <Clock size={16} className="text-sky-500" />
            <span>Times scheduled list</span>
          </h3>

          <div className="space-y-3 overflow-y-auto flex-1 max-h-[500px]">
            {loading ? (
              <div className="py-12 text-center text-slate-400">Loading scheduled queues...</div>
            ) : appointments.length === 0 ? (
              <div className="py-12 text-center text-slate-450 text-xs">No active appointment slots scheduled.</div>
            ) : (
              // Sort by date ascending
              [...appointments]
                .sort((a,b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())
                .map((a) => (
                  <div 
                    key={a.appointment_id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                      darkMode ? 'bg-slate-800/40 border-slate-750' : 'bg-slate-50/50 border-slate-100'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 leading-tight">{a.patient_name}</h4>
                        <div className="text-[10px] text-slate-400 mt-1 font-semibold flex items-center gap-1">
                          <Calendar size={11} />
                          <span>{a.appointment_date} at {a.appointment_time}</span>
                        </div>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        a.status === 'Completed' 
                          ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400' 
                          : a.status === 'Cancelled'
                            ? 'bg-rose-50 text-rose-500'
                            : 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400'
                      }`}>
                        {a.status}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold italic truncate">"{a.purpose || 'Follow-up consultation'}"</p>

                    <div className="flex border-t border-slate-100 dark:border-slate-800 pt-3 mt-1 justify-between items-center gap-2">
                      <div className="flex gap-1">
                        {a.status === 'Scheduled' && (
                          <button
                            onClick={() => handleStatusChange(a.appointment_id, 'Completed')}
                            title="Complete Consultation Session"
                            className="p-1 px-2.5 rounded bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 text-[10px] font-extrabold flex items-center gap-1 shadow-sm"
                          >
                            <CheckCircle2 size={11} />
                            <span>Done</span>
                          </button>
                        )}
                        {a.status === 'Scheduled' && (
                          <button
                            onClick={() => handleStatusChange(a.appointment_id, 'Cancelled')}
                            title="Cancel Reservation Session"
                            className="p-1 px-2 text-rose-550 hover:bg-rose-50 rounded text-[10px] font-extrabold flex items-center gap-1"
                          >
                            <XCircle size={11} />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                      
                      <button
                        onClick={() => handleDeleteAppointment(a.appointment_id)}
                        className="p-1 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-md transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* FORM DIALOG SCHEDULE POPUP FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border flex flex-col ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">Schedule Clinic Slot</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Select a registered patient and pick an open date calendar slot.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Select Enrolled Patient *</label>
                <select
                  required
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="">-- Choose Patient --</option>
                  {patsListForSelectOptionFilterOfDropdown(patients).map(p => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.full_name} ({p.patient_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Reservation Date *</label>
                  <input
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Time Slot *</label>
                  <input
                    type="time"
                    required
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Purpose / Consultation Reason</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Incurred Joint Stiffness Check-up..."
                  className={`w-full px-3 py-2.5 rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                  }`}
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className={`px-4 py-2 rounded-xl font-bold border ${
                    darkMode 
                      ? 'bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-300' 
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-650'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Book Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function patsListForSelectOptionFilterOfDropdown(patients: Patient[]) {
  return [...patients].sort((a,b) => a.full_name.localeCompare(b.full_name));
}
