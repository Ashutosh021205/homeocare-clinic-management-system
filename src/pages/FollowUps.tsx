import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { ReminderLog } from '../types.js';
import { 
  Clock, 
  Send, 
  History, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  Bell,
  Search,
  Filter,
  Check
} from 'lucide-react';

interface FollowUpsProps {
  darkMode: boolean;
}

export default function FollowUps({ darkMode }: FollowUpsProps) {
  const [followups, setFollowups] = useState<any[]>([]);
  const [history, setHistory] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSegment, setActiveSegment] = useState<'due' | 'sent'>('due');
  
  // Quick filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Auto trigger loading
  const [sendingAll, setSendingAll] = useState(false);

  const fetchFollowupDetails = async () => {
    try {
      setLoading(true);
      const [dueList, histLogs] = await Promise.all([
        api.getFollowups(),
        api.getRemindersHistory()
      ]);
      setFollowups(dueList);
      setHistory(histLogs);
    } catch (err) {
      console.error("Failed to fetch follow-ups:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowupDetails();
  }, []);

  const handleManualReminder = async (patientId: string) => {
    try {
      const res = await api.sendReminder(patientId);
      alert(res.message);
      fetchFollowupDetails();
    } catch (err: any) {
      alert(err.message || "Failed to trigger simulated SMS send.");
    }
  };

  const handleAutoDispatch = async () => {
    try {
      setSendingAll(true);
      const res = await api.triggerAutoReminders();
      alert(res.message);
      fetchFollowupDetails();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSendingAll(false);
    }
  };

  // Search and status filters
  const processedFollowUps = followups.filter(f => {
    const term = searchTerm.toLowerCase();
    const matchName = f.patient_name.toLowerCase().includes(term) || f.patient_id.toLowerCase().includes(term);
    const matchStatus = statusFilter ? f.status === statusFilter : true;
    return matchName && matchStatus;
  });

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Header Block */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Patient Follow-ups & Reminders</h1>
          <p className="text-slate-400 text-xs mt-1">Automatically evaluate prescription dates, trigger automated SMS reminders, and review delivered logs.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleAutoDispatch}
            disabled={sendingAll}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white rounded-xl font-bold text-xs transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
          >
            {sendingAll ? (
              <div className="h-4.5 w-4.5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Bell size={14} className="animate-pulse" />
                <span>Auto-dispatch Today's Due</span>
              </>
            )}
          </button>

          <button
            onClick={fetchFollowupDetails}
            className={`h-10 w-10 border rounded-xl flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
              darkMode ? 'border-slate-800 text-slate-205' : 'border-slate-150 text-slate-650'
            }`}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </section>

      {/* Segment selection buttons */}
      <section className="flex border-b border-slate-150 dark:border-slate-800 pb-px gap-6">
        <button
          onClick={() => setActiveSegment('due')}
          className={`pb-3 text-xs font-black uppercase tracking-wider relative transition-colors ${
            activeSegment === 'due' 
              ? 'text-teal-600 dark:text-teal-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span>Active Follow-up Queue</span>
          {activeSegment === 'due' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-500 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveSegment('sent')}
          className={`pb-3 text-xs font-black uppercase tracking-wider relative transition-colors ${
            activeSegment === 'sent' 
              ? 'text-teal-600 dark:text-teal-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <span>Reminders Sent Log History</span>
          {activeSegment === 'sent' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-500 rounded-full" />
          )}
        </button>
      </section>

      {activeSegment === 'due' ? (
        <>
          {/* Quick Filter Box */}
          <section className={`p-4 rounded-2xl border flex flex-col md:flex-row gap-4 items-center ${
            darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
          }`}>
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search patient name, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-11 pr-4 py-2 text-xs font-semibold rounded-xl focus:outline-none transition-all border ${
                  darkMode 
                    ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-teal-500' 
                    : 'bg-slate-50 border-slate-150 text-slate-800 focus:bg-white focus:border-teal-500'
                }`}
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter size={14} className="text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none w-full md:w-auto ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-150 text-slate-600'
                }`}
              >
                <option value="">All Follow-up Windows</option>
                <option value="Today">Due Today</option>
                <option value="Overdue">Overdue Course Completion</option>
                <option value="Upcoming">Upcoming Due</option>
              </select>
            </div>
          </section>

          {/* Followups Main Table Queue */}
          <section className={`border rounded-3xl overflow-hidden shadow-sm ${
            darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b text-slate-450 uppercase font-black text-[10px] tracking-wider ${
                    darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50/50 border-slate-100'
                  }`}>
                    <th className="px-6 py-4">Patient Case Details</th>
                    <th className="px-6 py-4">Prescribed Course</th>
                    <th className="px-6 py-4">Due Date</th>
                    <th className="px-6 py-4">Timeline Window</th>
                    <th className="px-6 py-4 text-right">Instant Notification Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-slate-450">
                        Analyzing clinical course timelines...
                      </td>
                    </tr>
                  ) : processedFollowUps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-slate-450">
                        No active due patient follow-ups registered under this query selection.
                      </td>
                    </tr>
                  ) : (
                    processedFollowUps.map((f, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/35 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 leading-tight">{f.patient_name}</div>
                          <span className="font-mono text-[9px] text-teal-605 dark:text-teal-400 mt-1 block font-bold">{f.patient_id} • Mob: {f.phone}</span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-700 dark:text-slate-200">{f.medicine_name} <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-md font-bold">{f.potency}</span></div>
                          <div className="text-[10px] text-slate-400 mt-1 font-medium">Recorded duration: {f.duration_days} days (Started {f.start_date})</div>
                        </td>

                        <td className="px-6 py-4 font-mono font-bold text-slate-700 dark:text-slate-200">
                          {f.follow_up_date}
                        </td>

                        <td className="px-6 py-4">
                          {f.status === 'Today' ? (
                            <span className="px-2.5 py-1 text-[10px] bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-black rounded-full uppercase tracking-wider animate-pulse">
                              Due Today
                            </span>
                          ) : f.status === 'Overdue' ? (
                            <span className="px-2.5 py-1 text-[10px] bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-black rounded-full uppercase tracking-wider">
                              Overdue
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black rounded-full uppercase tracking-wider">
                              Upcoming
                            </span>
                          )}
                        </td>

                        {/* Interactive Reminders Buttons */}
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleManualReminder(f.patient_id)}
                            className="px-3 py-1.5 rounded-lg text-xs bg-teal-50 dark:bg-teal-980 hover:bg-teal-500 hover:text-white text-teal-600 font-extrabold border border-teal-200 dark:border-teal-900 transition-all cursor-pointer flex items-center gap-1.5 ml-auto shadow-sm"
                          >
                            <Send size={11} />
                            <span>Send SMS</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        /* Sent Logs table history */
        <section className={`border rounded-3xl overflow-hidden shadow-sm ${
          darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
        }`}>
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400">
            Simulated dispatch outputs and SMS transit details
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b text-slate-450 uppercase font-black text-[10px] tracking-wider ${
                  darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50/50 border-slate-100'
                }`}>
                  <th className="px-6 py-4">Receiver Patient</th>
                  <th className="px-6 py-4">Dispatch Mode</th>
                  <th className="px-6 py-4">Dispatched At</th>
                  <th className="px-6 py-4">Message Template Text</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-slate-400">No message notifications logged in history files yet.</td>
                  </tr>
                ) : (
                  history.map((h, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/35 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-150">{h.patient_name}</td>
                      <td className="px-6 py-4 font-semibold text-slate-750 dark:text-slate-205">{h.reminder_type}</td>
                      <td className="px-6 py-4 font-mono text-slate-400 text-[10.5px]">
                        {new Date(h.sent_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 truncate max-w-xs text-slate-500 leading-relaxed dark:text-slate-400 font-semibold italic">
                        "{h.message}"
                      </td>
                      <td className="px-6 py-4 text-right">
                        {h.delivery_status === 'Delivered' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-black uppercase text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-400">
                            <CheckCircle size={10} />
                            <span>Delivered</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-black uppercase text-rose-500 bg-rose-50 dark:bg-rose-950/40">
                            <AlertCircle size={10} />
                            <span>Failed</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
