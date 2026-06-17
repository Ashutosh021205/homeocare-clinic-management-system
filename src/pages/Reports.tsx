import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { AuditLog } from '../types.js';
import { 
  BarChart3, 
  Database, 
  Download, 
  Upload, 
  FileClock, 
  ShieldCheck, 
  Search, 
  CheckCircle,
  FileSpreadsheet,
  CloudLightning,
  XCircle,
  X
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

interface ReportsProps {
  darkMode: boolean;
  onRefreshMetrics: () => void;
}

export default function Reports({ darkMode, onRefreshMetrics }: ReportsProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [logSearch, setLogSearch] = useState('');

  // Analytics local states
  const [symptoms, setSymptoms] = useState<any[]>([]);
  const [remedies, setRemedies] = useState<any[]>([]);
  const [patientGrowth, setPatientGrowth] = useState<any[]>([]);

  // Backup loading
  const [restoring, setRestoring] = useState(false);

  const loadReportsAndLogs = async () => {
    try {
      setLoading(true);
      const [auditLogs, statsRes] = await Promise.all([
        api.getAuditLogs(),
        api.getAnalytics()
      ]);
      setLogs(auditLogs);
      setSymptoms(statsRes.commonSymptoms);
      setRemedies(statsRes.commonRemedies);
      setPatientGrowth(statsRes.patientGrowth);
    } catch (err) {
      console.error("Failed to load audit logs or metrics reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportsAndLogs();
  }, []);

  const handleExportBackup = () => {
    // Access direct URL to let the browser download
    window.location.href = '/api/reports/export-excel';
  };

  const handleFileRestoreUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm("Caution: Uploading and restoring a database backup will completely replace all current patient records and inventories! Are you sure you want to proceed?")) {
      return;
    }

    try {
      setRestoring(true);
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const parsedJSON = JSON.parse(event.target?.result as string);
          const res = await api.restoreDatabase(parsedJSON);
          alert(res.message);
          loadReportsAndLogs();
          onRefreshMetrics(); // trigger badges update
        } catch (err) {
          alert("Invalid backup file format. Must be a valid HomeoCare JSON structure.");
        }
      };
      reader.readAsText(file);
    } catch (err) {
      console.error(err);
    } finally {
      setRestoring(false);
    }
  };

  // Filter logs list
  const filteredLogs = logs.filter(l => 
    l.user.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.details.toLowerCase().includes(logSearch.toLowerCase())
  );

  const COLORS = ['#14b8a6', '#0284c7', '#ec4899', '#f59e0b', '#8b5cf6'];

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Header Block */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Analytics, Backups & Clinical Logs</h1>
          <p className="text-slate-400 text-xs mt-1">Review practice audit logs, manage database preservation backups, and inspect analytics.</p>
        </div>
      </section>

      {/* Bento Grid: Backup Operations vs Analytics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Backup and Restore Box */}
        <div className={`p-5 rounded-3xl border ${
          darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800 shadow-sm'
        }`}>
          <h3 className="font-extrabold text-sm pb-3 border-b mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <Database size={16} className="text-sky-500" />
            <span>Clinic Data Backups</span>
          </h3>

          <p className="text-[10.5px] leading-relaxed text-slate-450 mt-1 dark:text-slate-400 font-semibold mb-4">
            Protect patients' visual histories and active remedy stock records. Backups compile patients list, history, and prescriptions.
          </p>

          <div className="space-y-3">
            {/* Download/Export Button */}
            <button
              onClick={handleExportBackup}
              className="w-full py-3 px-4 bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-teal-500/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download size={14} />
              <span>Export Database Backup (.JSON)</span>
            </button>

            {/* Upload/Import Button Label */}
            <label className="w-full py-3 px-4 border border-teal-500/30 hover:border-teal-500 text-teal-600 dark:hover:border-teal-400 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-teal-50/20">
              <Upload size={14} />
              <span>{restoring ? 'Loading Schema...' : 'Restore Database Backup'}</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileRestoreUpload}
                disabled={restoring}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Analytics remedies distribution */}
        <div className={`p-5 rounded-3xl border lg:col-span-2 ${
          darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800 shadow-sm'
        }`}>
          <h3 className="font-extrabold text-sm pb-3 border-b mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <BarChart3 size={16} className="text-teal-500" />
            <span>Prescribed Remedies Distribution Index</span>
          </h3>

          <div className="h-44 text-[10px] flex items-center justify-center">
            {remedies && remedies.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={remedies}>
                  <XAxis dataKey="remedy" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={35}>
                    {remedies.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 dark:text-slate-500 py-6 w-full">
                <BarChart3 size={24} className="mx-auto text-slate-350 dark:text-slate-600 mb-2" />
                <p className="font-bold text-xs text-slate-600 dark:text-slate-400">No Prescribed Remedies</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Remedy distribution indices will appear here when prescriptions are issued.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time clinical Audit Logs Lists */}
      <section className={`p-5 rounded-3xl border flex flex-col ${
        darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-808 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div>
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-slate-805 dark:text-slate-100">
              <FileClock size={16} className="text-emerald-500" />
              <span>Practice Audit Log Trails</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Recorded user login sessions, stock deducts, and consult registrations</p>
          </div>

          <div className="relative w-80">
            <Search className="absolute left-3 top-2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search actions or logs..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className={`w-full pl-9 pr-3 py-1.5 text-[11px] font-semibold rounded-xl focus:outline-none transition-all border ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 focus:border-teal-500' 
                  : 'bg-slate-50 border-slate-200 focus:bg-white focus:border-teal-500'
              }`}
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider">
                <th className="py-2">Log ID</th>
                <th className="py-2">User / Role</th>
                <th className="py-2">Action Category</th>
                <th className="py-2">Detailed Log Description</th>
                <th className="py-2 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800 font-medium">
              {filteredLogs.map((log) => (
                <tr key={log.log_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-slate-650 dark:text-slate-350">
                  <td className="py-3 font-mono text-[9px] font-bold text-slate-400">{log.log_id}</td>
                  <td className="py-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{log.user}</span>
                    <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded ml-1.5 font-bold">{log.role}</span>
                  </td>
                  <td className="py-3 font-black text-teal-600 dark:text-teal-400 text-[11px]">{log.action}</td>
                  <td className="py-3 max-w-xs truncate font-semibold text-slate-705 dark:text-slate-300" title={log.details}>{log.details}</td>
                  <td className="py-3 text-right text-[10px] font-mono text-slate-405">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
