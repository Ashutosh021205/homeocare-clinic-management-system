import { 
  Patient, 
  Consultation, 
  Prescription, 
  Appointment, 
  ReminderLog, 
  InventoryItem, 
  AuditLog,
  DashboardStats 
} from '../types.js';

const API_BASE = '/api';

// Obtain cached auth details from LocalStorage
export function getSavedAuth() {
  const data = localStorage.getItem('hc_auth');
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return null;
}

export function saveAuth(authData: { user: any; token: string }) {
  localStorage.setItem('hc_auth', JSON.stringify(authData));
}

export function clearAuth() {
  localStorage.removeItem('hc_auth');
}

// Global API Fetch wrapper with automatic auth header injection
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const auth = getSavedAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  } as Record<string, string>;

  if (auth?.token) {
    headers['Authorization'] = `Bearer ${auth.token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    const errText = await res.json().catch(() => ({ error: 'Unknown server error' }));
    throw new Error(errText.error || `HTTP error ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Authentication
  async login(username: string, password: string) {
    const data = await apiFetch<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    saveAuth(data);
    return data;
  },

  async logout() {
    try {
      await apiFetch<void>('/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn("Server logout failed, clearing local state anyway", e);
    }
    clearAuth();
  },

  async updateProfile(fullName: string) {
    const data = await apiFetch<{ success: boolean; user: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName })
    });
    const auth = getSavedAuth();
    if (auth) {
      auth.user = data.user;
      saveAuth(auth);
    }
    return data;
  },

  // Patients
  async getPatients(search?: string) {
    const queryStr = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiFetch<Patient[]>(`/patients${queryStr}`);
  },

  async getPatientById(id: string) {
    return apiFetch<Patient>(`/patients/${id}`);
  },

  async createPatient(patient: Omit<Patient, 'patient_id' | 'created_at'>) {
    return apiFetch<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(patient)
    });
  },

  async updatePatient(id: string, updates: Partial<Patient>) {
    return apiFetch<Patient>(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deletePatient(id: string) {
    return apiFetch<{ success: boolean; message: string }>(`/patients/${id}`, {
      method: 'DELETE'
    });
  },

  // Consultations
  async getConsultations(patientId?: string) {
    const queryStr = patientId ? `?patient_id=${encodeURIComponent(patientId)}` : '';
    return apiFetch<Consultation[]>(`/consultations${queryStr}`);
  },

  async createConsultation(consultation: Omit<Consultation, 'consultation_id' | 'created_at'>) {
    return apiFetch<Consultation>('/consultations', {
      method: 'POST',
      body: JSON.stringify(consultation)
    });
  },

  async updateConsultation(id: string, updates: Partial<Consultation>) {
    return apiFetch<Consultation>(`/consultations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteConsultation(id: string) {
    return apiFetch<{ success: boolean }>(`/consultations/${id}`, {
      method: 'DELETE'
    });
  },

  // Prescriptions
  async getPrescriptions(patientId?: string, consultationId?: string) {
    let query = '';
    if (consultationId) {
      query = `?consultation_id=${consultationId}`;
    } else if (patientId) {
      query = `?patient_id=${patientId}`;
    }
    return apiFetch<Prescription[]>(`/prescriptions${query}`);
  },

  async createPrescription(prescription: Omit<Prescription, 'prescription_id'>) {
    return apiFetch<Prescription>('/prescriptions', {
      method: 'POST',
      body: JSON.stringify(prescription)
    });
  },

  async updatePrescription(id: string, updates: Partial<Prescription>) {
    return apiFetch<Prescription>(`/prescriptions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deletePrescription(id: string) {
    return apiFetch<{ success: boolean }>(`/prescriptions/${id}`, {
      method: 'DELETE'
    });
  },

  // Appointments (Calendar Panel)
  async getAppointments() {
    return apiFetch<Appointment[]>('/appointments');
  },

  async createAppointment(appt: Omit<Appointment, 'appointment_id'>) {
    return apiFetch<Appointment>('/appointments', {
      method: 'POST',
      body: JSON.stringify(appt)
    });
  },

  async updateAppointment(id: string, updates: Partial<Appointment>) {
    return apiFetch<Appointment>(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteAppointment(id: string) {
    return apiFetch<{ success: boolean }>(`/appointments/${id}`, {
      method: 'DELETE'
    });
  },

  // Medicine Inventory
  async getInventory() {
    return apiFetch<InventoryItem[]>('/inventory');
  },

  async createInventoryItem(item: Omit<InventoryItem, 'medicine_id'>) {
    return apiFetch<InventoryItem>('/inventory', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  },

  async updateInventoryItem(id: string, updates: Partial<InventoryItem>) {
    return apiFetch<InventoryItem>(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  async deleteInventoryItem(id: string) {
    return apiFetch<{ success: boolean }>(`/inventory/${id}`, {
      method: 'DELETE'
    });
  },

  // Follow Ups list
  async getFollowups() {
    return apiFetch<any[]>('/followups');
  },

  // Reminders Log and Dispatches
  async getRemindersHistory() {
    return apiFetch<ReminderLog[]>('/reminders/history');
  },

  async sendReminder(patient_id: string) {
    return apiFetch<{ success: boolean; log: ReminderLog; message: string }>('/reminders/send', {
      method: 'POST',
      body: JSON.stringify({ patient_id, reminder_type: 'SMS' })
    });
  },

  async triggerAutoReminders() {
    return apiFetch<{ success: boolean; count: number; message: string }>('/reminders/auto-trigger', {
      method: 'POST'
    });
  },

  // Reports and dashboard statistics
  async getAnalytics() {
    return apiFetch<{
      stats: DashboardStats;
      patientGrowth: Array<{ month: string; patients: number }>;
      commonSymptoms: Array<{ symptom: string; count: number }>;
      commonRemedies: Array<{ remedy: string; count: number }>;
    }>('/reports/analytics');
  },

  // Audit Logs
  async getAuditLogs() {
    return apiFetch<AuditLog[]>('/logs');
  },

  // Backup and Restore
  async restoreDatabase(backupData: any) {
    return apiFetch<{ success: boolean; message: string }>('/reports/restore', {
      method: 'POST',
      body: JSON.stringify(backupData)
    });
  }
};
