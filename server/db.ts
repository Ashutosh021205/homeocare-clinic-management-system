import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { 
  Patient, 
  Consultation, 
  Prescription, 
  Appointment, 
  ReminderLog, 
  InventoryItem, 
  AuditLog,
  User
} from '../src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure database file directory exists
if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

interface DBStructure {
  patients: Patient[];
  consultations: Consultation[];
  prescriptions: Prescription[];
  appointments: Appointment[];
  reminders: ReminderLog[];
  inventory: InventoryItem[];
  auditLogs: AuditLog[];
  users: User[];
}

const DEFAULT_USERS: User[] = [
  { username: 'doctor', fullName: 'Dr. Samuel Hahnemann', role: 'Doctor' },
  { username: 'assistant', fullName: 'John Kent', role: 'Assistant' }
];

const INITIAL_MEDICINES: InventoryItem[] = [
  { medicine_id: "MED-101", medicine_name: "Arsenicum Album", quantity: 120, reorder_level: 20, supplier: "HomeoSource India" },
  { medicine_id: "MED-102", medicine_name: "Nux Vomica", quantity: 15, reorder_level: 25, supplier: "Schwabe Laboratories" }, // Low Stock
  { medicine_id: "MED-103", medicine_name: "Lycopodium Clavatum", quantity: 80, reorder_level: 15, supplier: "SBL Pvt Ltd" },
  { medicine_id: "MED-104", medicine_name: "Pulsatilla Pratensis", quantity: 8, reorder_level: 10, supplier: "Dr. Reckeweg" }, // Low Stock
  { medicine_id: "MED-105", medicine_name: "Thuja Occidentalis", quantity: 45, reorder_level: 15, supplier: "SBL Pvt Ltd" },
  { medicine_id: "MED-106", medicine_name: "Arnican Montana", quantity: 150, reorder_level: 30, supplier: "Dr. Reckeweg" },
  { medicine_id: "MED-107", medicine_name: "Silicea Terra", quantity: 60, reorder_level: 20, supplier: "Schwabe Laboratories" },
  { medicine_id: "MED-108", medicine_name: "Sulfur", quantity: 12, reorder_level: 15, supplier: "HomeoSource India" } // Low Stock
];

// Seed patients
const INITIAL_PATIENTS: Patient[] = [];

// Seed consultations (unlimited support)
const INITIAL_CONSULTATIONS: Consultation[] = [];

// Seed prescriptions with automated follow_up_date
const INITIAL_PRESCRIPTIONS: Prescription[] = [];

// Seed Appointments (Calendar/Scheduling)
const INITIAL_APPOINTMENTS: Appointment[] = [];

// Seed Reminder Logs (Automatic or Manual WhatsApp/SMS Sends)
const INITIAL_REMINDERS: ReminderLog[] = [];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    log_id: "LOG-801",
    user: "doctor",
    role: "Doctor",
    action: "System Reset",
    timestamp: new Date().toISOString(),
    details: "HomeoCare Clinical Database cleared and reset for live clinical launch."
  }
];

class JSONDatabase {
  private data: DBStructure = {
    patients: [],
    consultations: [],
    prescriptions: [],
    appointments: [],
    reminders: [],
    inventory: [],
    auditLogs: [],
    users: []
  };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        
        // Overwrite or migration trigger for clean start:
        // If they have Arjun Sharma (which is our previous test seed) or we have more than 0 patients, clear it
        const hasTestData = this.data.patients && this.data.patients.some(p => p.patient_id === 'HC-1001' || p.full_name === 'Arjun Sharma');
        if (hasTestData) {
          this.data = {
            patients: [],
            consultations: [],
            prescriptions: [],
            appointments: [],
            reminders: [],
            inventory: [],
            auditLogs: [
              {
                log_id: `LOG-reset-${Date.now()}`,
                user: "system",
                role: "Doctor",
                action: "Database Cleared",
                timestamp: new Date().toISOString(),
                details: "Sandbox test patients and preset seed histories successfully cleared for pristine production start."
              }
            ],
            users: DEFAULT_USERS
          };
          this.save();
        }

        // Ensure all top-level keys exist
        if (!this.data.patients) this.data.patients = [];
        if (!this.data.consultations) this.data.consultations = [];
        if (!this.data.prescriptions) this.data.prescriptions = [];
        if (!this.data.appointments) this.data.appointments = [];
        if (!this.data.reminders) this.data.reminders = [];
        if (!this.data.inventory) this.data.inventory = [];
        if (!this.data.auditLogs) this.data.auditLogs = [];
        if (!this.data.users) this.data.users = DEFAULT_USERS;
      } else {
        // First run: populate seed data
        this.data = {
          patients: INITIAL_PATIENTS,
          consultations: INITIAL_CONSULTATIONS,
          prescriptions: INITIAL_PRESCRIPTIONS,
          appointments: INITIAL_APPOINTMENTS,
          reminders: INITIAL_REMINDERS,
          inventory: [],
          auditLogs: INITIAL_AUDIT_LOGS,
          users: DEFAULT_USERS
        };
        this.save();
      }
    } catch (error) {
      console.error("Failed to load JSON database:", error);
      // Fallback
      this.data = {
        patients: INITIAL_PATIENTS,
        consultations: INITIAL_CONSULTATIONS,
        prescriptions: INITIAL_PRESCRIPTIONS,
        appointments: INITIAL_APPOINTMENTS,
        reminders: INITIAL_REMINDERS,
        inventory: [],
        auditLogs: INITIAL_AUDIT_LOGS,
        users: DEFAULT_USERS
      };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error("Failed to save JSON database:", error);
    }
  }

  // UTILITY HELPER
  logAction(username: string, role: 'Doctor' | 'Assistant', action: string, details: string) {
    const log: AuditLog = {
      log_id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: username,
      role: role,
      action,
      timestamp: new Date().toISOString(),
      details
    };
    this.data.auditLogs.unshift(log);
    // Limit to 500 logs
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 500);
    }
    this.save();
  }

  // AUDIT LOGS
  getAuditLogs(): AuditLog[] {
    return this.data.auditLogs;
  }

  // PATIENTS
  getPatients(): Patient[] {
    return this.data.patients;
  }

  getPatientById(id: string): Patient | undefined {
    return this.data.patients.find(p => p.patient_id === id);
  }

  addPatient(p: Omit<Patient, 'patient_id' | 'created_at'>, username: string, role: 'Doctor' | 'Assistant'): Patient {
    const nextNum = this.data.patients.length > 0 
      ? Math.max(...this.data.patients.map(pat => {
          const match = pat.patient_id.match(/\d+/);
          return match ? parseInt(match[0], 10) : 1000;
        })) + 1
      : 1001;

    const newPatient: Patient = {
      ...p,
      patient_id: `HC-${nextNum}`,
      created_at: new Date().toISOString()
    };
    this.data.patients.unshift(newPatient);
    this.logAction(username, role, "Patient Registered", `Registered new patient: ${newPatient.full_name} (${newPatient.patient_id})`);
    this.save();
    return newPatient;
  }

  updatePatient(id: string, updates: Partial<Patient>, username: string, role: 'Doctor' | 'Assistant'): Patient {
    const idx = this.data.patients.findIndex(p => p.patient_id === id);
    if (idx === -1) throw new Error("Patient not found");
    const updated = { ...this.data.patients[idx], ...updates };
    this.data.patients[idx] = updated;
    this.logAction(username, role, "Patient Updated", `Updated patient profile for: ${updated.full_name} (${id})`);
    this.save();
    return updated;
  }

  deletePatient(id: string, username: string, role: 'Doctor' | 'Assistant'): boolean {
    const idx = this.data.patients.findIndex(p => p.patient_id === id);
    if (idx === -1) return false;
    const name = this.data.patients[idx].full_name;
    this.data.patients.splice(idx, 1);
    
    // Cascading delete optional but let's keep references clean
    this.data.consultations = this.data.consultations.filter(c => c.patient_id !== id);
    this.data.prescriptions = this.data.prescriptions.filter(p => p.patient_id !== id);
    this.data.appointments = this.data.appointments.filter(a => a.patient_id !== id);
    this.data.reminders = this.data.reminders.filter(r => r.patient_id !== id);

    this.logAction(username, role, "Patient Deleted", `Deleted patient: ${name} (${id}) and all cascading history.`);
    this.save();
    return true;
  }

  // CONSULTATIONS
  getConsultations(): Consultation[] {
    return this.data.consultations;
  }

  getPatientConsultations(patientId: string): Consultation[] {
    return this.data.consultations
      .filter(c => c.patient_id === patientId)
      .sort((a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime());
  }

  addConsultation(c: Omit<Consultation, 'consultation_id' | 'created_at'>, username: string, role: 'Doctor' | 'Assistant'): Consultation {
    const nextId = `CON-${Date.now()}`;
    const newConsultation: Consultation = {
      ...c,
      consultation_id: nextId,
      created_at: new Date().toISOString()
    };
    
    this.data.consultations.unshift(newConsultation);
    
    // Record log
    const patName = this.getPatientById(c.patient_id)?.full_name || c.patient_id;
    this.logAction(username, role, "Consultation Added", `Added consultation (${nextId}) for patient: ${patName}`);
    this.save();
    return newConsultation;
  }

  updateConsultation(id: string, updates: Partial<Consultation>, username: string, role: 'Doctor' | 'Assistant'): Consultation {
    const idx = this.data.consultations.findIndex(c => c.consultation_id === id);
    if (idx === -1) throw new Error("Consultation not found");
    const updated = { ...this.data.consultations[idx], ...updates };
    this.data.consultations[idx] = updated;
    this.logAction(username, role, "Consultation Updated", `Updated consultation details for ${id}`);
    this.save();
    return updated;
  }

  deleteConsultation(id: string, username: string, role: 'Doctor' | 'Assistant'): boolean {
    const idx = this.data.consultations.findIndex(c => c.consultation_id === id);
    if (idx === -1) return false;
    const patId = this.data.consultations[idx].patient_id;
    this.data.consultations.splice(idx, 1);
    
    // Cascade delete prescriptions for this consultation
    this.data.prescriptions = this.data.prescriptions.filter(p => p.consultation_id !== id);
    
    this.logAction(username, role, "Consultation Deleted", `Deleted consultation ${id} for patient ${patId}`);
    this.save();
    return true;
  }

  // PRESCRIPTIONS
  getPrescriptions(): Prescription[] {
    return this.data.prescriptions;
  }

  getPatientPrescriptions(patientId: string): Prescription[] {
    return this.data.prescriptions.filter(p => p.patient_id === patientId);
  }

  getConsultationPrescriptions(consultationId: string): Prescription[] {
    return this.data.prescriptions.filter(p => p.consultation_id === consultationId);
  }

  addPrescription(p: Omit<Prescription, 'prescription_id'>, username: string, role: 'Doctor' | 'Assistant'): Prescription {
    const nextId = `PRX-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    
    // Automatically calculate follow_up_date
    // FollowUpDate = PrescriptionStartDate + DurationDays
    const startDate = new Date(p.start_date || new Date().toISOString().split('T')[0]);
    startDate.setDate(startDate.getDate() + (parseInt(p.duration_days as any, 10) || 0));
    const followUpDateStr = startDate.toISOString().split('T')[0];

    const newPrescription: Prescription = {
      ...p,
      prescription_id: nextId,
      duration_days: parseInt(p.duration_days as any, 10) || 0,
      follow_up_date: followUpDateStr
    };

    this.data.prescriptions.push(newPrescription);

    // Automatically deduct inventory stock if matching medicine name exists
    const stockItem = this.data.inventory.find(
      i => i.medicine_name.toLowerCase() === p.medicine_name.toLowerCase()
    );
    if (stockItem) {
      stockItem.quantity = Math.max(0, stockItem.quantity - 1); // Deduct generic 1 box/bottle for simplicity
    }

    this.logAction(username, role, "Prescription Prescribed", `Prescribed medicine ${p.medicine_name} ${p.potency} (Duration: ${p.duration_days} days)`);
    this.save();
    return newPrescription;
  }

  updatePrescription(id: string, updates: Partial<Prescription>, username: string, role: 'Doctor' | 'Assistant'): Prescription {
    const idx = this.data.prescriptions.findIndex(p => p.prescription_id === id);
    if (idx === -1) throw new Error("Prescription not found");

    // Re-calculate follow-up date if start_date or duration_days is updated
    let calculatedFollowUp = this.data.prescriptions[idx].follow_up_date;
    const newStartDate = updates.start_date || this.data.prescriptions[idx].start_date;
    const newDuration = updates.duration_days !== undefined ? parseInt(updates.duration_days as any, 10) : this.data.prescriptions[idx].duration_days;

    if (newStartDate && newDuration !== undefined) {
      const startDate = new Date(newStartDate);
      startDate.setDate(startDate.getDate() + newDuration);
      calculatedFollowUp = startDate.toISOString().split('T')[0];
    }

    const updated: Prescription = {
      ...this.data.prescriptions[idx],
      ...updates,
      duration_days: newDuration,
      follow_up_date: calculatedFollowUp
    };
    this.data.prescriptions[idx] = updated;
    this.logAction(username, role, "Prescription Updated", `Updated prescription details of ${id}`);
    this.save();
    return updated;
  }

  deletePrescription(id: string, username: string, role: 'Doctor' | 'Assistant'): boolean {
    const idx = this.data.prescriptions.findIndex(p => p.prescription_id === id);
    if (idx === -1) return false;
    const medName = this.data.prescriptions[idx].medicine_name;
    this.data.prescriptions.splice(idx, 1);
    this.logAction(username, role, "Prescription Deleted", `Deleted prescribed medicine: ${medName}`);
    this.save();
    return true;
  }

  // APPOINTMENTS
  getAppointments(): Appointment[] {
    return this.data.appointments;
  }

  addAppointment(a: Omit<Appointment, 'appointment_id'>, username: string, role: 'Doctor' | 'Assistant'): Appointment {
    const nextId = `APP-${Date.now()}`;
    
    // Lookup latest patient name if not supplied
    let patName = a.patient_name;
    if (!patName) {
      patName = this.getPatientById(a.patient_id)?.full_name || "Unknown Patient";
    }

    const newAppt: Appointment = {
      ...a,
      appointment_id: nextId,
      patient_name: patName
    };

    this.data.appointments.push(newAppt);
    this.logAction(username, role, "Appointment Scheduled", `Scheduled appointment for ${patName} on ${a.appointment_date} at ${a.appointment_time}`);
    this.save();
    return newAppt;
  }

  updateAppointment(id: string, updates: Partial<Appointment>, username: string, role: 'Doctor' | 'Assistant'): Appointment {
    const idx = this.data.appointments.findIndex(a => a.appointment_id === id);
    if (idx === -1) throw new Error("Appointment not found");
    const updated = { ...this.data.appointments[idx], ...updates };
    this.data.appointments[idx] = updated;
    
    this.logAction(username, role, "Appointment Updated", `Updated appointment status/time for ${id}`);
    this.save();
    return updated;
  }

  deleteAppointment(id: string, username: string, role: 'Doctor' | 'Assistant'): boolean {
    const idx = this.data.appointments.findIndex(a => a.appointment_id === id);
    if (idx === -1) return false;
    const name = this.data.appointments[idx].patient_name;
    const date = this.data.appointments[idx].appointment_date;
    this.data.appointments.splice(idx, 1);
    this.logAction(username, role, "Appointment Cancelled", `Cancelled appointment for ${name} on ${date}`);
    this.save();
    return true;
  }

  // INVENTORY (MEDICINE INVENTORY)
  getInventory(): InventoryItem[] {
    return this.data.inventory;
  }

  addInventoryItem(item: Omit<InventoryItem, 'medicine_id'>, username: string, role: 'Doctor' | 'Assistant'): InventoryItem {
    const nextId = `MED-${101 + this.data.inventory.length}`;
    const newItem: InventoryItem = {
      ...item,
      medicine_id: nextId,
      quantity: parseInt(item.quantity as any, 10) || 0,
      reorder_level: parseInt(item.reorder_level as any, 10) || 0
    };
    this.data.inventory.push(newItem);
    this.logAction(username, role, "Inventory Item Added", `Added new medicine to inventory: ${item.medicine_name}`);
    this.save();
    return newItem;
  }

  updateInventoryItem(id: string, updates: Partial<InventoryItem>, username: string, role: 'Doctor' | 'Assistant'): InventoryItem {
    const idx = this.data.inventory.findIndex(i => i.medicine_id === id);
    if (idx === -1) throw new Error("Inventory item not found");
    
    const updated = { 
      ...this.data.inventory[idx], 
      ...updates,
      quantity: updates.quantity !== undefined ? parseInt(updates.quantity as any, 10) : this.data.inventory[idx].quantity,
      reorder_level: updates.reorder_level !== undefined ? parseInt(updates.reorder_level as any, 10) : this.data.inventory[idx].reorder_level
    };

    this.data.inventory[idx] = updated;
    this.logAction(username, role, "Inventory Item Updated", `Updated inventory details for ${updated.medicine_name}`);
    this.save();
    return updated;
  }

  deleteInventoryItem(id: string, username: string, role: 'Doctor' | 'Assistant'): boolean {
    const idx = this.data.inventory.findIndex(i => i.medicine_id === id);
    if (idx === -1) return false;
    const name = this.data.inventory[idx].medicine_name;
    this.data.inventory.splice(idx, 1);
    this.logAction(username, role, "Inventory Item Deleted", `Removed medicine ${name} from inventory`);
    this.save();
    return true;
  }

  // REMINDER LOGS (SIMULATED SMS & WHATSAPP)
  getReminders(): ReminderLog[] {
    return this.data.reminders;
  }

  addReminderLog(rem: Omit<ReminderLog, 'reminder_id' | 'sent_at'>, username: string, role: 'Doctor' | 'Assistant'): ReminderLog {
    const newRem: ReminderLog = {
      ...rem,
      reminder_id: `REM-${Date.now()}`,
      sent_at: new Date().toISOString()
    };
    this.data.reminders.unshift(newRem);
    this.logAction(username, role, "Reminder Sent", `Sent ${rem.reminder_type} reminder to ${rem.patient_name} - Status: ${rem.delivery_status}`);
    this.save();
    return newRem;
  }

  // USER MANAGEMENT
  getUsers(): User[] {
    return this.data.users || [];
  }

  updateUser(username: string, updates: Partial<User>, currentUsername: string, currentRole: 'Doctor' | 'Assistant'): User {
    if (!this.data.users) this.data.users = [];
    const idx = this.data.users.findIndex(u => u.username === username);
    if (idx === -1) throw new Error("User not found");
    const updated = { ...this.data.users[idx], ...updates };
    this.data.users[idx] = updated;
    this.logAction(currentUsername, currentRole, "User Profile Updated", `User ${username} profile updated.`);
    this.save();
    return updated;
  }

  // FULL BACKUP RESTORE
  importDatabase(fullData: any, username: string, role: 'Doctor' | 'Assistant') {
    if (fullData && Array.isArray(fullData.patients)) {
      this.data.patients = fullData.patients;
      this.data.consultations = fullData.consultations || [];
      this.data.prescriptions = fullData.prescriptions || [];
      this.data.appointments = fullData.appointments || [];
      this.data.reminders = fullData.reminders || [];
      this.data.inventory = fullData.inventory || [];
      this.data.auditLogs = fullData.auditLogs || [];
      this.save();
      this.logAction(username, role, "Database Restored", "Clinic backup file successfully imported and active.");
      return true;
    }
    return false;
  }

  exportDatabase(): DBStructure {
    return this.data;
  }
}

export const db = new JSONDatabase();
export default db;
