import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { Patient } from '../types.js';
import { 
  Users, 
  PlusCircle, 
  Search, 
  Trash2, 
  Edit3, 
  UserPlus, 
  FileSpreadsheet, 
  ArrowRight,
  Filter,
  X
} from 'lucide-react';

interface PatientsProps {
  onSelectedPatient: (patientId: string) => void;
  userRole: 'Doctor' | 'Assistant';
  darkMode: boolean;
}

export default function Patients({ onSelectedPatient, userRole, darkMode }: PatientsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [bloodFilter, setBloodFilter] = useState('');

  // Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState('');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [address, setAddress] = useState('');
  const [occupation, setOccupation] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [email, setEmail] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  const fetchPatientsList = async () => {
    try {
      setLoading(true);
      const res = await api.getPatients(searchTerm);
      setPatients(res);
    } catch (err) {
      console.error("Failed to load patients:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientsList();
  }, [searchTerm]);

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedId('');
    setFullName('');
    setGender('Male');
    setAge('');
    setDob('');
    setPhone('');
    setAlternatePhone('');
    setAddress('');
    setOccupation('');
    setBloodGroup('');
    setEmail('');
    setEmergencyContact('');
    setShowModal(true);
  };

  const openEditModal = (p: Patient) => {
    setIsEditing(true);
    setSelectedId(p.patient_id);
    setFullName(p.full_name);
    setGender(p.gender);
    setAge(p.age.toString());
    setDob(p.dob);
    setPhone(p.phone);
    setAlternatePhone(p.alternate_phone);
    setAddress(p.address);
    setOccupation(p.occupation);
    setBloodGroup(p.blood_group);
    setEmail(p.email);
    setEmergencyContact(p.emergency_contact);
    setShowModal(true);
  };

  const handleSavePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      full_name: fullName,
      gender,
      age: parseInt(age, 10) || 0,
      dob,
      phone,
      alternate_phone: alternatePhone,
      address,
      occupation,
      blood_group: bloodGroup,
      email,
      emergency_contact: emergencyContact
    };

    try {
      if (isEditing && selectedId) {
        await api.updatePatient(selectedId, payload);
      } else {
        await api.createPatient(payload);
      }
      setShowModal(false);
      fetchPatientsList();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to record patient");
    }
  };

  const handleDeletePatient = async (id: string) => {
    if (confirm("Are you extremely sure you want to permanently delete this patient profile and all cascade history? This action cannot be undone.")) {
      try {
        await api.deletePatient(id);
        fetchPatientsList();
      } catch (err: any) {
        alert(err.message || "Failed to delete patient");
      }
    }
  };

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Apply filters client-side
  const filteredPatients = patients.filter(p => {
    if (genderFilter && p.gender !== genderFilter) return false;
    if (bloodFilter && p.blood_group !== bloodFilter) return false;
    return true;
  });

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Header Banner */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Patients Directory</h1>
          <p className="text-slate-400 text-xs mt-1">Enroll new clinic profiles, organize records, view timeline progression and schedule audits.</p>
        </div>
        <div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold text-xs shadow-md shadow-teal-500/10 cursor-pointer text-center"
          >
            <UserPlus size={16} />
            <span>Enroll New Patient</span>
          </button>
        </div>
      </section>

      {/* Filter and Search Utility Box */}
      <section className={`p-4 rounded-2xl border flex flex-col md:flex-row gap-4 items-center ${
        darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
      }`}>
        {/* Full search query */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search instantly by Patient ID, full name or contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-11 pr-4 py-2 text-xs font-semibold rounded-xl focus:outline-none transition-all ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-slate-100 border focus:border-teal-500' 
                : 'bg-slate-50 border-slate-150 border text-slate-800 focus:bg-white focus:border-teal-500'
            }`}
          />
        </div>

        {/* Gender Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter size={14} className="text-slate-400 shrink-0" />
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className={`px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none w-full md:w-auto ${
              darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-150 text-slate-600'
            }`}
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Blood Group Filter */}
        <select
          value={bloodFilter}
          onChange={(e) => setBloodFilter(e.target.value)}
          className={`px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none w-full md:w-auto ${
            darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-150 text-slate-600'
          }`}
        >
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map(bg => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
      </section>

      {/* Directory Queue list */}
      <section className={`border rounded-3xl overflow-hidden shadow-sm ${
        darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-slate-450 uppercase font-black text-[10px] tracking-wider ${
                darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50/50 border-slate-100'
              }`}>
                <th className="px-6 py-4">Patient Profile</th>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Demographics</th>
                <th className="px-6 py-4">Telephone</th>
                <th className="px-6 py-4 text-center">Blood</th>
                <th className="px-6 py-4 text-right">Actions Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <div className="h-6 w-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Synchronising Directory Database...
                  </td>
                </tr>
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No active patient logs match the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPatients.map(p => (
                  <tr 
                    key={p.patient_id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/35 transition-colors cursor-pointer group"
                    onClick={() => onSelectedPatient(p.patient_id)}
                  >
                    {/* Name */}
                    <td className="px-6 py-4 items-center gap-3">
                      <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{p.full_name}</div>
                      <div className="text-[10px] text-slate-400 mt-1 truncate max-w-[200px] font-semibold">{p.address}</div>
                    </td>
                    
                    {/* ID */}
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-black bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 px-3 py-1 rounded-full">
                        {p.patient_id}
                      </span>
                    </td>

                    {/* Gender Age */}
                    <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200">
                      {p.age} yrs / {p.gender}
                    </td>

                    {/* Telephone */}
                    <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-400">
                      {p.phone}
                      {p.alternate_phone && (
                        <div className="text-[10px] text-slate-400 mt-0.5">{p.alternate_phone}</div>
                      )}
                    </td>

                    {/* Blood group */}
                    <td className="px-6 py-4 text-center font-bold text-slate-700 dark:text-slate-200">
                      {p.blood_group || 'N/A'}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-teal-600 transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        
                        {userRole === 'Doctor' && (
                          <button
                            onClick={() => handleDeletePatient(p.patient_id)}
                            className="p-1.5 rounded-lg text-slate-450 hover:bg-rose-50 dark:hover:bg-rose-950 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}

                        <button
                          onClick={() => onSelectedPatient(p.patient_id)}
                          className="ml-2 flex items-center gap-1 px-3 py-1.5 bg-slate-100 group-hover:bg-teal-50 hover:text-teal-600 dark:bg-slate-800 text-[10px] font-bold rounded-lg transition-all"
                        >
                          <span>Case File</span>
                          <ArrowRight size={10} className="transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* FORM DIALOG POPUP FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border flex flex-col max-h-[90vh] ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">{isEditing ? "Modify Patient Profile" : "Enroll New Patient Log"}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Please provide accurate contact details for automated reminders.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSavePatient} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Arjun Das"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="arjun.das@google.com"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Telephone */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Mobile Telephone *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Alternate phone */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Alternative Contact</label>
                  <input
                    type="tel"
                    value={alternatePhone}
                    onChange={(e) => setAlternatePhone(e.target.value)}
                    placeholder="9876543211"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Age *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* DOB */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Biological Gender *</label>
                  <div className="flex gap-4 mt-1">
                    {['Male', 'Female', 'Other'].map(g => (
                      <label key={g} className="flex items-center gap-1.5 font-semibold">
                        <input
                          type="radio"
                          name="gender"
                          checked={gender === g}
                          onChange={() => setGender(g as any)}
                          className="accent-teal-500"
                        />
                        <span>{g}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Blood Group */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Blood Group</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  >
                    <option value="">Unknown / N/A</option>
                    {BLOOD_GROUPS.map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                {/* Occupation */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Occupation</label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Contractor"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Emergency Contact */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Emergency Beneficiary & Contact</label>
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="Relation Name - 987654321x"
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200 focus:bg-white'
                    }`}
                  />
                </div>
              </div>

              {/* Home Address */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Full Postal Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street No. 12, Flat 101, Crossroad..."
                  className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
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
                  {isEditing ? "Save Profile Changes" : "Confirm Enrollment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
