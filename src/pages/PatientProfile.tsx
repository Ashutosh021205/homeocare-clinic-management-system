import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { Patient, Consultation, Prescription, ReminderLog } from '../types.js';
import { 
  Users, 
  ChevronLeft, 
  Calendar, 
  Trash2, 
  PlusCircle, 
  Clock, 
  Award, 
  Activity, 
  FileText, 
  Printer, 
  History, 
  NotebookPen,
  ChevronDown,
  ChevronUp,
  Sliders,
  Send,
  Pill,
  MapPin,
  Briefcase,
  Droplet,
  CheckCircle,
  X
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface PatientProfileProps {
  patientId: string;
  onBack: () => void;
  darkMode: boolean;
}

export default function PatientProfile({ patientId, onBack, darkMode }: PatientProfileProps) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [reminders, setReminders] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Accordion lists
  const [expandedConsultId, setExpandedConsultId] = useState<string | null>(null);

  // Modals
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [activeConsultationId, setActiveConsultationId] = useState('');
  
  // Printable letterhead Rx modal
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printConsultation, setPrintConsultation] = useState<Consultation | null>(null);

  // New Consultation Form States
  const [complaints, setComplaints] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [durationOfSymptoms, setDurationOfSymptoms] = useState('');
  const [history, setHistory] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');
  const [lifestyleNotes, setLifestyleNotes] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [recoveryIndex, setRecoveryIndex] = useState(0); // 0-10 Recovery Slider

  // New Prescription Form States
  const [medicineName, setMedicineName] = useState('');
  const [potency, setPotency] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [durationDays, setDurationDays] = useState('15');
  const [instructions, setInstructions] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  const loadProfileDetails = async () => {
    try {
      setLoading(true);
      const [pat, consults, prxs, rems] = await Promise.all([
        api.getPatientById(patientId),
        api.getConsultations(patientId),
        api.getPrescriptions(patientId),
        api.getRemindersHistory()
      ]);

      setPatient(pat);
      setConsultations(consults);
      setPrescriptions(prxs);
      
      // Filter reminders for this specific patient
      setReminders(rems.filter(r => r.patient_id === patientId));

      // Expand first consultation by default
      if (consults.length > 0) {
        setExpandedConsultId(consults[0].consultation_id);
      }
    } catch (err) {
      console.error("Profile load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileDetails();
  }, [patientId]);

  const handleCreateConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date();
    const payload = {
      patient_id: patientId,
      visit_date: today.toISOString().split('T')[0],
      visit_time: today.toTimeString().split(' ')[0].substring(0, 5),
      complaints,
      symptoms,
      duration_of_symptoms: durationOfSymptoms,
      history,
      family_history: familyHistory,
      lifestyle_notes: lifestyleNotes,
      doctor_notes: doctorNotes,
      recovery_index: recoveryIndex
    };

    try {
      const created = await api.createConsultation(payload);
      setShowConsultModal(false);
      
      // Clear inputs
      setComplaints('');
      setSymptoms('');
      setDurationOfSymptoms('');
      setHistory('');
      setFamilyHistory('');
      setLifestyleNotes('');
      setDoctorNotes('');
      setRecoveryIndex(0);

      // Instantly open prescription modal for this fresh consultation
      setActiveConsultationId(created.consultation_id);
      setShowPrescriptionModal(true);
      
      loadProfileDetails();
    } catch (err: any) {
      alert(err.message || "Failed to log consultation text.");
    }
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      consultation_id: activeConsultationId,
      patient_id: patientId,
      medicine_name: medicineName,
      potency,
      dosage,
      frequency,
      duration_days: parseInt(durationDays, 10) || 15,
      instructions,
      start_date: startDate,
      follow_up_date: '' // will be automatically formulated backend
    };

    try {
      await api.createPrescription(payload);
      
      // Reset prescription form fields
      setMedicineName('');
      setPotency('');
      setDosage('');
      setFrequency('');
      setDurationDays('15');
      setInstructions('');

      // Refresh list
      loadProfileDetails();

      // Ask if doctor wants to add another medicine to this prescription list
      if (!confirm("Medicine added to prescription list! Would you like to prescribe another remedy and add it to this visit's list?")) {
        setShowPrescriptionModal(false);
      }
    } catch (err: any) {
      alert(err.message || "Failed to prescribe remedy.");
    }
  };

  const handleDeleteConsultation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this consultation and all its prescribed remedies?")) {
      try {
        await api.deleteConsultation(id);
        loadProfileDetails();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handlePrintTrigger = (c: Consultation) => {
    setPrintConsultation(c);
    setShowPrintModal(true);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="h-10 w-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs font-semibold text-slate-400">Evaluating Patient History...</span>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex-1 p-8 text-center text-slate-400">
        Patient record not found. 
        <button onClick={onBack} className="text-teal-500 underline ml-2">Go back</button>
      </div>
    );
  }

  // RECOVERY RATES CHART DATA FORMULATED
  // Format consultations sorted by visiting date
  const chartData = consultations
    .map(c => ({
      date: c.visit_date,
      recovery: c.recovery_index * 10
    }))
    .reverse();

  // CHRONOLOGICAL TIMELINE COMBINATION MODEL
  // We compile Registered Event + Visits + Prescription details + Reminder SMS alerts
  const timelineEvents: Array<{
    type: 'registered' | 'visit' | 'prescription' | 'reminder';
    date: string;
    title: string;
    desc: string;
    iconColor: string;
    rawDate: Date;
  }> = [];

  // Register Event
  timelineEvents.push({
    type: 'registered',
    date: new Date(patient.created_at).toLocaleDateString(),
    title: 'Patient Profile Created',
    desc: `Case record enrolled under code ${patient.patient_id} with blood group group ${patient.blood_group || 'N/A'}.`,
    iconColor: 'bg-emerald-500',
    rawDate: new Date(patient.created_at)
  });

  // Consultations
  consultations.forEach(c => {
    timelineEvents.push({
      type: 'visit',
      date: new Date(c.visit_date).toLocaleDateString(),
      title: 'Consultation & Diagnostics',
      desc: `Diagnosed chief complaints: "${c.complaints}". Symptoms observed: "${c.symptoms}". Selected Patient Recovery Rating: ${c.recovery_index}/10.`,
      iconColor: 'bg-teal-500',
      rawDate: new Date(`${c.visit_date}T${c.visit_time || '10:00'}`)
    });
  });

  // Remedies Prescribed
  prescriptions.forEach(p => {
    timelineEvents.push({
      type: 'prescription',
      date: new Date(p.start_date).toLocaleDateString(),
      title: 'Remedy Dispensed',
      desc: `Prescribed: ${p.medicine_name} ${p.potency} — Dosage: ${p.dosage} (${p.frequency}) for ${p.duration_days} days. Follow-up is calculated on ${p.follow_up_date}.`,
      iconColor: 'bg-indigo-500',
      rawDate: new Date(p.start_date)
    });
  });

  // Reminders Log sent
  reminders.forEach(r => {
    timelineEvents.push({
      type: 'reminder',
      date: new Date(r.sent_at).toLocaleDateString(),
      title: `${r.reminder_type} Reminder Dispatched`,
      desc: `Content: "${r.message.slice(0, 100)}...". Delivery: ${r.delivery_status}`,
      iconColor: 'bg-amber-500',
      rawDate: new Date(r.sent_at)
    });
  });

  // Sorting timeline events descending
  const sortedTimeline = timelineEvents.sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Back navigation header bar */}
      <section className="flex items-center gap-4 border-b pb-4 border-slate-200 dark:border-slate-800">
        <button
          onClick={onBack}
          className={`h-9 w-9 rounded-xl border flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
            darkMode ? 'border-slate-800 text-slate-100' : 'border-slate-150 text-slate-650'
          }`}
        >
          <ChevronLeft size={16} />
        </button>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400">Patient Case File</span>
          <h1 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>{patient.full_name}</span>
            <span className="font-mono text-xs bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 font-bold px-2.5 py-0.5 rounded-full">
              {patient.patient_id}
            </span>
          </h1>
        </div>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setShowConsultModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold text-xs transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
          >
            <PlusCircle size={14} />
            <span>Record Consultation</span>
          </button>
        </div>
      </section>

      {/* Profile demographic grid bento */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Demographics Card + Patient Recovery index line chart */}
        <div className="space-y-6 lg:col-span-1">
          {/* Demographic summary */}
          <div className={`p-5 rounded-3xl border space-y-4 ${
            darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}>
            <h3 className="font-extrabold text-sm border-b pb-2.5 border-slate-100 dark:border-slate-800 flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <Users size={16} className="text-teal-500" />
              <span>Demographic & Address</span>
            </h3>

            <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Gender & Age</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 mt-1 block">{patient.gender}, {patient.age}y</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Blood Group</span>
                <span className="font-semibold text-teal-600 dark:text-teal-400 mt-1 block font-bold">{patient.blood_group || 'Not Specified'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Date of Birth</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 mt-1 flex items-center gap-1.5 leading-tight">
                  <Calendar size={12} className="text-slate-400" />
                  {patient.dob || 'N/A'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Mobile Number</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 mt-1 block">{patient.phone}</span>
                {patient.alternate_phone && (
                  <span className="font-mono text-slate-400 text-[10px] mt-0.5 block">{patient.alternate_phone} (Alt)</span>
                )}
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Postal Address</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 mt-1 flex items-start gap-1.5 leading-relaxed">
                  <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
                  {patient.address || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Occupation</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 mt-1 flex items-center gap-1.5 line-clamp-1">
                  <Briefcase size={12} className="text-slate-400 shrink-0" />
                  {patient.occupation || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Beneficiary Contact</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 mt-1 block truncate leading-tight">{patient.emergency_contact || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Patient Recovery Indices Analytics Graph */}
          {consultations.length > 0 && (
            <div className={`p-5 rounded-3xl border ${
              darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Recovery Index Index</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Visits recovery trend progression (%)</p>
                </div>
                <Activity size={16} className="text-teal-500 shrink-0" />
              </div>
              <div className="h-32 text-[9px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={8} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={8} tickLine={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="recovery" stroke="#0d9488" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right Side tabs block: Clinical consultations chronic history */}
        <div className="space-y-6 lg:col-span-2">
          {/* Medical Consultations Lists */}
          <div className={`p-5 rounded-3xl border ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800 shadow-sm'
          }`}>
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-slate-800 dark:text-slate-100 mb-4 border-b pb-2">
              <History size={16} className="text-sky-500" />
              <span>Diagnostic & Prescriptions Registry</span>
            </h3>

            {consultations.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No medical consultations recorded yet for this patient profile. Click "Record Consultation" to log their first diagnostic session.
              </div>
            ) : (
              <div className="space-y-3">
                {consultations.map((c) => {
                  const isExpanded = expandedConsultId === c.consultation_id;
                  const activePrxs = prescriptions.filter(p => p.consultation_id === c.consultation_id);
                  return (
                    <div 
                      key={c.consultation_id}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        isExpanded 
                          ? 'border-teal-500 ring-1 ring-teal-500/10'
                          : darkMode ? 'border-slate-800 bg-slate-800/20' : 'border-slate-100 hover:bg-slate-50/50'
                      }`}
                    >
                      {/* Accordion header line */}
                      <div 
                        onClick={() => setExpandedConsultId(isExpanded ? null : c.consultation_id)}
                        className={`p-4 flex justify-between items-center cursor-pointer text-xs ${
                          isExpanded && !darkMode ? 'bg-teal-50/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-2 rounded-full bg-teal-500 shrink-0" />
                          <span className="font-black text-slate-750 dark:text-slate-200">Visit of {c.visit_date} ({c.visit_time})</span>
                          <span className="font-mono text-[9px] bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 px-2 py-0.5 rounded-md font-bold shrink-0">
                            Rating: {c.recovery_index}/10
                          </span>
                        </div>
                        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handlePrintTrigger(c)}
                            title="Generate Letterhead & Print Prescription"
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-teal-600 hover:text-teal-700 rounded-lg shrink-0 transition-colors flex items-center gap-1 font-semibold text-[10px]"
                          >
                            <Printer size={13} />
                            <span>Print script</span>
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveConsultationId(c.consultation_id);
                              setShowPrescriptionModal(true);
                            }}
                            title="Prescribe Additional Medicines"
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-810 text-sky-600 rounded-lg shrink-0 transition-colors"
                          >
                            <PlusCircle size={14} />
                          </button>

                          <button
                            onClick={(e) => handleDeleteConsultation(c.consultation_id, e)}
                            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-600 rounded-lg shrink-0 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>

                          {isExpanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                        </div>
                      </div>

                      {/* Accordion expanded content */}
                      {isExpanded && (
                        <div className={`p-4 border-t text-xs space-y-4 leading-relaxed ${
                          darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50/20 border-slate-100'
                        }`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-0.5">Complaints evaluated</span>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">{c.complaints}</p>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-0.5">Observed Symptoms</span>
                              <p className="font-medium text-slate-700 dark:text-slate-350">{c.symptoms || 'N/A'}</p>
                            </div>
                            {c.history && (
                              <div className="col-span-1 md:col-span-2">
                                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-0.5">Patient Medical Background</span>
                                <p className="text-slate-600 dark:text-slate-350">{c.history}</p>
                              </div>
                            )}
                            {c.family_history && (
                              <div>
                                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-0.5">Family Inherited History</span>
                                <p className="text-slate-600 dark:text-slate-350">{c.family_history}</p>
                              </div>
                            )}
                            {c.lifestyle_notes && (
                              <div>
                                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-0.5">Lifestyle Notes</span>
                                <p className="text-slate-600 dark:text-slate-350">{c.lifestyle_notes}</p>
                              </div>
                            )}
                            {c.doctor_notes && (
                              <div className="col-span-1 md:col-span-2 bg-teal-50/15 p-3 rounded-xl border border-teal-500/10">
                                <span className="text-[10px] text-teal-600 dark:text-teal-400 font-extrabold uppercase block mb-1">Potentisation / Repertorization Analysis</span>
                                <p className="text-slate-700 dark:text-slate-300 italic font-medium">"{c.doctor_notes}"</p>
                              </div>
                            )}
                          </div>

                          {/* Medicines prescribed during this consultation session */}
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider mb-1">Prescribed Remedies List</span>
                            {activePrxs.length === 0 ? (
                              <div className="p-3 bg-slate-50 dark:bg-slate-800/20 text-slate-400 text-center rounded-xl font-medium">
                                No specific remedies registered yet for this consultation. Click the "+" sign to prescribe.
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {activePrxs.map(p => (
                                  <div key={p.prescription_id} className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between md:items-center gap-3 ${
                                    darkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50/40 border-slate-150'
                                  }`}>
                                    <div className="flex gap-3 items-center">
                                      <div className="h-8 w-8 bg-sky-100 dark:bg-sky-950/40 text-sky-600 rounded-lg flex items-center justify-center shrink-0">
                                        <Pill size={16} />
                                      </div>
                                      <div>
                                        <div className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                                          {p.medicine_name} <span className="text-[10px] bg-teal-150 dark:bg-teal-900text-teal-700 px-2.5 py-0.5 shrink-0 rounded-full font-bold">{p.potency}</span>
                                        </div>
                                        <div className="text-[10px] text-slate-450 dark:text-slate-400 mt-1 font-semibold">
                                          Dosage: {p.dosage} — Freq: {p.frequency} — Duration: {p.duration_days} days ({p.instructions})
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 justify-between">
                                      <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2.5 py-0.5 rounded-full">
                                        Follow Up: {p.follow_up_date}
                                      </span>
                                      <button
                                        onClick={() => {
                                          if (confirm("Delete prescribed remedy?")) {
                                            api.deletePrescription(p.prescription_id).then(() => loadProfileDetails());
                                          }
                                        }}
                                        className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chronological interactive beautifully designed Patient Timeline */}
          <div className={`p-5 rounded-3xl border ${
            darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}>
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-slate-800 dark:text-slate-100 mb-6 border-b pb-2">
              <History size={16} className="text-emerald-500 shrink-0" />
              <span>Complete Patient Chronological Timeline</span>
            </h3>

            <div className="relative border-l-2 border-slate-100 dark:border-slate-800 pl-6 ml-3 space-y-6">
              {sortedTimeline.length === 0 ? (
                <div className="text-slate-400 text-xs">No entries recorded in current lifecycle.</div>
              ) : (
                sortedTimeline.map((ev, i) => (
                  <div key={i} className="relative group">
                    {/* Circle Node indicator */}
                    <div className={`absolute left-[-31px] top-1 h-4 w-4 rounded-full border-2 border-white dark:border-slate-850 shadow-md ${ev.iconColor}`} />
                    
                    {/* Timestamp */}
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ev.date}</div>
                    
                    {/* Bubble body with hover */}
                    <div className={`p-3 rounded-2xl border mt-1.5 transition-all group-hover:shadow-md ${
                      darkMode ? 'bg-slate-850/40 border-slate-805 hover:bg-slate-800' : 'bg-slate-50/20 border-slate-100 hover:bg-slate-50'
                    }`}>
                      <h4 className="font-extrabold text-xs text-slate-850 dark:text-slate-200">{ev.title}</h4>
                      <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400 mt-1 font-semibold">{ev.desc}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: RECORD MEDICAL CONSULTATION OR VISIT */}
      {showConsultModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border flex flex-col max-h-[90vh] ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">Record Clinical Consultation</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Log complaints, symptoms, recovery rating progress, and potencies.</p>
              </div>
              <button 
                onClick={() => setShowConsultModal(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateConsultation} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              {/* Complaints & Symptoms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Chief Complaints *</label>
                  <textarea
                    rows={2}
                    required
                    value={complaints}
                    onChange={(e) => setComplaints(e.target.value)}
                    placeholder="Acidity and burning chest pain, worse late nights..."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Observed Symptoms / Modalities *</label>
                  <textarea
                    rows={2}
                    required
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="Midnight aggravation, drinking warm tea relieves chest pain..."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Duration of Complaints</label>
                  <input
                    type="text"
                    value={durationOfSymptoms}
                    onChange={(e) => setDurationOfSymptoms(e.target.value)}
                    placeholder="e.g. 6 months, 2 years"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                {/* Patient Recovery Index slider (0-10) */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
                    Patient Recovery Index: <span className="text-teal-600 font-extrabold">{recoveryIndex * 10}% Recovery</span>
                  </label>
                  <div className="flex items-center gap-3 mt-2">
                    <Sliders size={14} className="text-slate-400 shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={recoveryIndex}
                      onChange={(e) => setRecoveryIndex(parseInt(e.target.value, 10))}
                      className="w-full accent-teal-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                    <span className="font-mono font-bold">{recoveryIndex}/10</span>
                  </div>
                </div>
              </div>

              {/* Patient and Family histories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Previous Medical History</label>
                  <textarea
                    rows={2}
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="Regular ingestion of antacids..."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Family Medical Background</label>
                  <textarea
                    rows={2}
                    value={familyHistory}
                    onChange={(e) => setFamilyHistory(e.target.value)}
                    placeholder="Father has type 2 diabetes..."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Diet & Lifestyle Notes</label>
                  <input
                    type="text"
                    value={lifestyleNotes}
                    onChange={(e) => setLifestyleNotes(e.target.value)}
                    placeholder="High daily coffee consumption, 4-5 cups. Inconsistent sleep patterns."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-teal-600 dark:text-teal-400 mb-1">Doctor's Prescribing Analysis notes</label>
                  <textarea
                    rows={2}
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes(e.target.value)}
                    placeholder="Arsenicum Album chosen due to high bed anxiety, constitutional matching and late night reflux..."
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-250 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowConsultModal(false)}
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
                  Save & Add Prescriptions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD REMEDY TO PRESCRIPTIONS LIST */}
      {showPrescriptionModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border flex flex-col ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">Prescribe Homeopathic Remedy</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Assign remedy name, potency, dosage amount, and course duration.</p>
              </div>
              <button 
                onClick={() => setShowPrescriptionModal(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddPrescription} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Medicine / Remedy Name *</label>
                <input
                  type="text"
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="e.g. Arsenicum Album, Nux Vomica"
                  className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Potency */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Potency *</label>
                  <input
                    type="text"
                    required
                    value={potency}
                    onChange={(e) => setPotency(e.target.value)}
                    placeholder="e.g. 30C, 200C, 1M"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                {/* Dosage */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Dosage size *</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 4 Pills, 5 Drops"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                {/* Frequency */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Frequency *</label>
                  <input
                    type="text"
                    required
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    placeholder="e.g. Twice Daily, Once Daily"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                {/* Duration Days */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Duration course (Days) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="15"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Instructions */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Instructions *</label>
                  <input
                    type="text"
                    required
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Before Meals, Empty Stomach"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPrescriptionModal(false)}
                  className={`px-4 py-2 rounded-xl font-bold border ${
                    darkMode 
                      ? 'bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-305' 
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-650'
                  }`}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Prescribe Remedy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT DIALOG MODAL (Beautiful printable medical script format) */}
      {showPrintModal && printConsultation && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white text-slate-850 rounded-3xl overflow-hidden shadow-2xl p-8 flex flex-col max-h-[92vh]">
            <div className="border-b-2 border-teal-500 pb-5 mb-5 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-teal-650 flex items-center gap-2">
                  <Activity className="text-teal-500 animate-pulse" />
                  <span>Dr. Samuel Hahnemann, MD (Hom)</span>
                </h1>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Classical Homeopathy Medical Clinic</p>
                <p className="text-[9px] text-slate-400 mt-1">Regd No. 123456 • 101, Healing Touch Complex, Mumbai • Tel: +91 98765 43210</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] bg-teal-50 text-teal-650 font-bold px-3 py-1 rounded-full border border-teal-500/10">Prescription Record</span>
                <p className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-wider">Session visit Date</p>
                <p className="text-xs font-semibold text-slate-705 mt-0.5">{printConsultation.visit_date} ({printConsultation.visit_time})</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 text-xs text-slate-700">
              {/* Patient Profile info */}
              <div className="grid grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 font-medium">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Patient Name</span>
                  <span className="font-extrabold text-sm text-slate-800 leading-tight mt-0.5 block">{patient.full_name}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Patient Code</span>
                  <span className="font-mono text-xs font-bold text-slate-800 mt-0.5 block">{patient.patient_id}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Demographics</span>
                  <span className="text-slate-850 mt-0.5 block">{patient.age}y / {patient.gender}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Blood Group</span>
                  <span className="font-bold text-teal-600 mt-0.5 block">{patient.blood_group || 'N/A'}</span>
                </div>
              </div>

              {/* Chief Complaints & diagnostics */}
              <div className="space-y-3">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold mb-0.5">Chief Complaints diagnosed</span>
                  <p className="font-semibold text-slate-800 leading-relaxed">"{printConsultation.complaints}"</p>
                </div>
                {printConsultation.symptoms && (
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold mb-0.5">Accompanying Symptoms</span>
                    <p className="text-slate-650 italic">Observed: {printConsultation.symptoms}</p>
                  </div>
                )}
                <div className="p-3.5 rounded-xl border border-teal-500/10 bg-teal-50/10">
                  <span className="text-[9px] text-teal-600 block uppercase font-black mb-1">Miasm / Vital Force Evaluation notes</span>
                  <p className="text-slate-700 italic">"Patient exhibits {printConsultation.symptoms.toLowerCase()}. Selected remedies calculated to trigger homeopathic vital force response."</p>
                </div>
              </div>

              {/* R_X medicines table list */}
              <div className="space-y-3">
                <h3 className="text-base font-bold text-teal-650 border-b pb-1 flex items-center gap-1.5">
                  <span className="font-black text-lg">℞</span>
                  <span>Remedies Presplaced</span>
                </h3>
                
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="py-2">Medicine Remedy</th>
                      <th className="py-2">Potency</th>
                      <th className="py-2">Dosage Amount</th>
                      <th className="py-2">Times Schedule</th>
                      <th className="py-2 text-right">Course Days</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {prescriptions
                      .filter(p => p.consultation_id === printConsultation.consultation_id)
                      .map((p, index) => (
                        <tr key={index} className="text-slate-700 font-semibold">
                          <td className="py-3 font-extrabold text-slate-900">{p.medicine_name}</td>
                          <td className="py-3 text-teal-600 font-bold">{p.potency}</td>
                          <td className="py-3 text-slate-500">{p.dosage}</td>
                          <td className="py-3 text-slate-500">{p.frequency} ({p.instructions})</td>
                          <td className="py-3 text-right font-bold">{p.duration_days} Days</td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Follow up instructions */}
              <div className="pt-4 border-t border-slate-150 flex justify-between items-end text-[10.5px]">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Calculated Follow up</span>
                  <p className="font-bold text-amber-600 text-xs mt-1">Please report back on or around: {
                    prescriptions.filter(p => p.consultation_id === printConsultation.consultation_id)[0]?.follow_up_date || 'Clinic call schedule'
                  }</p>
                </div>
                <div className="text-right pr-4 font-bold text-slate-400">
                  <div className="h-12 w-32 border-b border-dashed border-slate-300 mb-1" />
                  <span>Authorized Signature / Seal</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end gap-3 no-print">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl font-bold bg-slate-50 text-slate-650 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={15} />
                <span>Trigger System Printer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
