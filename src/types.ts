export interface User {
  username: string;
  fullName: string;
  role: 'Doctor' | 'Assistant';
}

export interface Patient {
  patient_id: string; // e.g. "HC-1001"
  full_name: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  dob: string;
  phone: string;
  alternate_phone: string;
  address: string;
  occupation: string;
  blood_group: string;
  email: string;
  emergency_contact: string;
  created_at: string;
}

export interface Consultation {
  consultation_id: string; // e.g. "CON-1001"
  patient_id: string;
  visit_date: string;
  visit_time: string;
  complaints: string;
  symptoms: string; // Comma separated or string
  duration_of_symptoms: string;
  history: string; // Previous medical history
  family_history: string;
  lifestyle_notes: string;
  doctor_notes: string;
  recovery_index: number; // 0-10 Recovery Rating
  created_at: string;
}

export interface Prescription {
  prescription_id: string;
  consultation_id: string;
  patient_id: string; // Derived / stored for easy querying
  medicine_name: string;
  potency: string; // e.g. "30C"
  dosage: string; // e.g. "4 Pills"
  frequency: string; // e.g. "Twice Daily"
  duration_days: number;
  instructions: string; // e.g. "Before Meals"
  start_date: string;
  follow_up_date: string;
}

export interface Appointment {
  appointment_id: string;
  patient_id: string;
  patient_name: string;
  appointment_date: string;
  appointment_time: string;
  purpose: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface ReminderLog {
  reminder_id: string;
  patient_id: string;
  patient_name: string;
  reminder_type: 'SMS';
  sent_at: string;
  delivery_status: 'Sent' | 'Delivered' | 'Failed';
  message: string;
}

export interface InventoryItem {
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  reorder_level: number;
  supplier: string;
}

export interface AuditLog {
  log_id: string;
  user: string;
  role: 'Doctor' | 'Assistant';
  action: string;
  timestamp: string;
  details: string;
}

export interface DashboardStats {
  totalPatients: number;
  appointmentsToday: number;
  followupsToday: number;
  activePrescriptions: number;
  monthlyConsultations: number;
  lowStockCount: number;
}
