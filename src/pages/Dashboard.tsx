import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { DashboardStats, Patient, Consultation } from '../types.js';
import { 
  Users, 
  CalendarCheck, 
  Clock, 
  NotebookPen, 
  AlertTriangle, 
  PlusCircle, 
  Pill,
  TrendingUp,
  Activity,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface DashboardProps {
  onNavigate: (tab: string) => void;
  onSelectPatient: (patientId: string) => void;
  onRefreshMetrics: () => void;
  darkMode: boolean;
}

export default function Dashboard({ onNavigate, onSelectPatient, onRefreshMetrics, darkMode }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [patientGrowth, setPatientGrowth] = useState<any[]>([]);
  const [commonSymptoms, setCommonSymptoms] = useState<any[]>([]);
  const [commonRemedies, setCommonRemedies] = useState<any[]>([]);
  
  const [latestPatients, setLatestPatients] = useState<Patient[]>([]);
  const [latestConsults, setLatestConsults] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics();
      setStats(res.stats);
      setPatientGrowth(res.patientGrowth);
      setCommonSymptoms(res.commonSymptoms);
      setCommonRemedies(res.commonRemedies);

      // Fetch latest Patients and Consultations for tables
      const [patients, consults] = await Promise.all([
        api.getPatients(),
        api.getConsultations()
      ]);
      setLatestPatients(patients.slice(0, 5));
      setLatestConsults(consults.slice(0, 5));
      
      onRefreshMetrics(); // Sync sidebar badge counts
    } catch (err) {
      console.error("Dashboard metrics error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="h-10 w-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs font-semibold text-slate-400">Assembling Medical Operations...</span>
      </div>
    );
  }

  // Color palette for Pie chart
  const PIE_COLORS = ['#38bdf8', '#0d9488', '#f59e0b', '#ec4899', '#8b5cf6'];

  const metricCards = [
    {
      title: 'Total Patients',
      value: stats?.totalPatients || 0,
      icon: Users,
      color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-400',
      tab: 'patients'
    },
    {
      title: "Today's Appointments",
      value: stats?.appointmentsToday || 0,
      icon: CalendarCheck,
      color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-450',
      tab: 'appointments'
    },
    {
      title: 'Follow-ups Due Today',
      value: stats?.followupsToday || 0,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400',
      tab: 'followups',
      highlight: stats?.followupsToday ? stats.followupsToday > 0 : false
    },
    {
      title: 'Active Prescriptions',
      value: stats?.activePrescriptions || 0,
      icon: NotebookPen,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400'
    },
    {
      title: 'Monthly Consultations',
      value: stats?.monthlyConsultations || 0,
      icon: Activity,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400'
    },
    {
      title: 'Low Stock Remedies',
      value: stats?.lowStockCount || 0,
      icon: Pill,
      color: stats?.lowStockCount && stats.lowStockCount > 0 
        ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-450' 
        : 'text-slate-600 bg-slate-50 dark:bg-slate-900 dark:text-slate-405',
      tab: 'inventory',
      highlight: stats?.lowStockCount ? stats.lowStockCount > 0 : false
    }
  ];

  return (
    <div className="flex-1 p-6 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Greeting Banner */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Welcome!</h1>
          <p className="text-slate-400 text-xs mt-1">Find Patient data.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('patients')}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold text-xs transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
          >
            <PlusCircle size={14} />
            <span>Schedule Patient</span>
          </button>
        </div>
      </section>

      {/* Metrics Bento Row */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {metricCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              onClick={() => card.tab ? onNavigate(card.tab) : null}
              className={`p-4 rounded-2xl border transition-all ${
                card.tab ? 'cursor-pointer hover:shadow-lg hover:-translate-y-0.5' : ''
              } ${
                card.highlight 
                  ? 'border-amber-300 dark:border-amber-900 bg-amber-50/10 dark:bg-amber-950/10'
                  : darkMode 
                    ? 'bg-slate-850 border-slate-800 text-white' 
                    : 'bg-white border-slate-150 text-slate-700'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-2.5 rounded-xl ${card.color}`}>
                  <Icon size={18} />
                </div>
                {card.tab && (
                  <ChevronRight size={14} className="text-slate-350 dark:text-slate-600" />
                )}
              </div>
              <div className="mt-4">
                <span className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 block tracking-wide truncate">{card.title}</span>
                <span className="text-2xl font-black mt-1 block tracking-tight">{card.value}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Analytical Charts Block */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly growth Area chart */}
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Patient Registrations</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Chronological growth trend over months</p>
            </div>
            <TrendingUp size={16} className="text-teal-500" />
          </div>
          <div className="h-48 text-[10px] flex items-center justify-center">
            {patientGrowth && patientGrowth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={patientGrowth}>
                  <defs>
                    <linearGradient id="colorPat" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="patients" stroke="#0d9488" strokeWidth={2} fillOpacity={1} fill="url(#colorPat)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 dark:text-slate-500 py-6 w-full">
                <TrendingUp size={24} className="mx-auto text-slate-350 dark:text-slate-600 mb-2" />
                <p className="font-bold text-xs text-slate-600 dark:text-slate-400">No Registrations Data</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 max-w-[200px] mx-auto">Register new patients to verify clinical volume statistics.</p>
              </div>
            )}
          </div>
        </div>

        {/* Symptoms chart */}
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Diagnosis Index</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Most common patient complaints</p>
            </div>
            <Activity size={16} className="text-sky-500" />
          </div>
          <div className="h-48 text-[10px] flex items-center justify-center">
            {commonSymptoms && commonSymptoms.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={commonSymptoms} layout="vertical">
                  <XAxis type="number" stroke="#94a3b8" fontSize={9} hide />
                  <YAxis dataKey="symptom" type="category" stroke="#94a3b8" fontSize={10} tickLine={false} width={80} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#38bdf8" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 dark:text-slate-500 py-6 w-full">
                <Activity size={24} className="mx-auto text-slate-350 dark:text-slate-600 mb-2" />
                <p className="font-bold text-xs text-slate-600 dark:text-slate-400">Diagnosis Index Empty</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 max-w-[200px] mx-auto">Log complaints in consultations to parse diagnosis metrics.</p>
              </div>
            )}
          </div>
        </div>

        {/* Prescription Remedies distribution */}
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Remedy Utilisation</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Distribution of most prescribed remedies</p>
            </div>
            <Pill size={16} className="text-indigo-500" />
          </div>
          <div className="h-48 flex items-center justify-center">
            {commonRemedies && commonRemedies.length > 0 ? (
              <div className="flex items-center justify-between w-full h-full">
                <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={commonRemedies}
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="remedy"
                      >
                        {commonRemedies.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 p-2 space-y-1.5 overflow-hidden">
                  {commonRemedies.map((item, index) => (
                    <div key={index} className="flex items-center gap-1.5 text-xs">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                      <span className="truncate font-semibold text-slate-700 dark:text-slate-350">{item.remedy}</span>
                      <span className="text-[10px] text-slate-400 ml-auto font-mono">({item.count})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-400 dark:text-slate-500 py-6 w-full">
                <Pill size={24} className="mx-auto text-slate-350 dark:text-slate-600 mb-2" />
                <p className="font-bold text-xs text-slate-600 dark:text-slate-400">No Prescriptions Issued</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 max-w-[200px] mx-auto">Issue remedy prescriptions to trace medical utilization statistics.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recents Logs Tables section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Registered Patients */}
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Latest Register Queue</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Most recently enrolled patients</p>
            </div>
            <button 
              onClick={() => onNavigate('patients')}
              className="group flex items-center gap-1 text-[11px] font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400"
            >
              <span>View Directory</span>
              <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2.5 font-bold">Patient</th>
                  <th className="py-2.5 font-bold">ID</th>
                  <th className="py-2.5 font-bold">Phone Number</th>
                  <th className="py-2.5 font-bold text-right">Age/Gender</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {latestPatients.map((p) => (
                  <tr 
                    key={p.patient_id} 
                    onClick={() => onSelectPatient(p.patient_id)}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer text-slate-700 dark:text-slate-200"
                  >
                    <td className="py-2.5 font-bold">{p.full_name}</td>
                    <td className="py-2.5 font-mono text-[10px] font-semibold text-teal-600 dark:text-teal-400">{p.patient_id}</td>
                    <td className="py-2.5 text-slate-450 dark:text-slate-400">{p.phone}</td>
                    <td className="py-2.5 text-right font-medium">{p.age}y / {p.gender.charAt(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Consultations Visits */}
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Recent Visits Logs</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Latest consultations diagnosed and evaluated</p>
            </div>
            <span className="text-[10px] font-mono bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded-md font-bold">Real-time</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2.5 font-bold">Patient ID</th>
                  <th className="py-2.5 font-bold">Visit Date</th>
                  <th className="py-2.5 font-bold">Chief Complaints</th>
                  <th className="py-2.5 font-bold text-right">Recovery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {latestConsults.map((c) => (
                  <tr 
                    key={c.consultation_id}
                    onClick={() => onSelectPatient(c.patient_id)}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer text-slate-700 dark:text-slate-200"
                  >
                    <td className="py-2.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-400">{c.patient_id}</td>
                    <td className="py-2.5 text-slate-500 dark:text-slate-400 font-medium">{c.visit_date}</td>
                    <td className="py-2.5 truncate max-w-xs font-semibold">{c.complaints}</td>
                    <td className="py-2.5 text-right font-bold text-teal-600 dark:text-teal-400">
                      {c.recovery_index > 0 ? `+${c.recovery_index * 10}%` : 'Baseline'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
