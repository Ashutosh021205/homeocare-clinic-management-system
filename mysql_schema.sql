-- ====================================================================
-- HOMEO_CARE CLINIC MANAGEMENT SYSTEM - PRODUCTION MYSQL DATABASE SCHEMA
-- Power BI Ready, Normalised Relational Model (3NF)
-- Optimized with Indexes for Fast Patient Searches & Cascade Integrity
-- ====================================================================

-- Create Database schema framework
CREATE DATABASE IF NOT EXISTS homeocare_clinic;
USE homeocare_clinic;

-- Disable Foreign Key checks to ensure clean, idempotent teardown and boots
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reminder_logs;
DROP TABLE IF EXISTS prescriptions;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS consultations;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------
-- 1. USERS (STAFF ACCESS CONTROL)
-- ----------------------------------------------------
CREATE TABLE users (
    username VARCHAR(50) NOT NULL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('Doctor', 'Assistant') NOT NULL DEFAULT 'Assistant',
    password_hash VARCHAR(255) NOT NULL, -- Recommended bcrypt or Argon2
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 2. PATIENTS LEDGER
-- ----------------------------------------------------
CREATE TABLE patients (
    patient_id VARCHAR(20) NOT NULL PRIMARY KEY, -- e.g. "HC-1001"
    full_name VARCHAR(100) NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    age INT NOT NULL CHECK (age >= 0),
    dob DATE NULL,
    phone VARCHAR(20) NOT NULL,
    alternate_phone VARCHAR(20) NULL,
    address TEXT NULL,
    occupation VARCHAR(100) NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NULL,
    email VARCHAR(100) NULL,
    emergency_contact VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Indexing details for fast search optimization
    INDEX idx_patients_name (full_name),
    INDEX idx_patients_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 3. CLINICAL CONSULTATIONS (Unlimited History)
-- ----------------------------------------------------
CREATE TABLE consultations (
    consultation_id VARCHAR(30) NOT NULL PRIMARY KEY, -- e.g. "CON-17185012"
    patient_id VARCHAR(20) NOT NULL,
    visit_date DATE NOT NULL,
    visit_time TIME NOT NULL,
    complaints TEXT NOT NULL,
    symptoms TEXT NOT NULL,
    duration_of_symptoms VARCHAR(100) NULL,
    history TEXT NULL, -- Previous Medical History
    family_history TEXT NULL,
    lifestyle_notes TEXT NULL,
    doctor_notes TEXT NULL, -- Repertorization analysis
    recovery_index INT NOT NULL DEFAULT 0 CHECK (recovery_index BETWEEN 0 AND 10), -- 0-10 Rating slider
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_consult_patient FOREIGN KEY (patient_id) 
        REFERENCES patients(patient_id) ON DELETE CASCADE,
    INDEX idx_consult_date (visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 4. PRESCRIPTIONS (Dispensed Remedies)
-- ----------------------------------------------------
CREATE TABLE prescriptions (
    prescription_id VARCHAR(40) NOT NULL PRIMARY KEY,
    consultation_id VARCHAR(30) NOT NULL,
    patient_id VARCHAR(20) NOT NULL,
    medicine_name VARCHAR(100) NOT NULL,
    potency VARCHAR(30) NOT NULL, -- e.g. "30C", "200C"
    dosage VARCHAR(50) NOT NULL, -- e.g. "4 Pills", "5 Drops"
    frequency VARCHAR(50) NOT NULL, -- e.g. "Twice Daily"
    duration_days INT NOT NULL DEFAULT 15,
    instructions VARCHAR(255) NULL, -- e.g. "Before Meals"
    start_date DATE NOT NULL,
    follow_up_date DATE NOT NULL, -- Auto calculated: start_date + duration_days
    
    CONSTRAINT fk_prescription_consult FOREIGN KEY (consultation_id) 
        REFERENCES consultations(consultation_id) ON DELETE CASCADE,
    CONSTRAINT fk_prescription_patient FOREIGN KEY (patient_id) 
        REFERENCES patients(patient_id) ON DELETE CASCADE,
    INDEX idx_follow_up (follow_up_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 5. CLINICAL APPOINTMENTS (Calendar slots)
-- ----------------------------------------------------
CREATE TABLE appointments (
    appointment_id VARCHAR(30) NOT NULL PRIMARY KEY,
    patient_id VARCHAR(20) NOT NULL,
    patient_name VARCHAR(100) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    purpose VARCHAR(255) NULL,
    status ENUM('Scheduled', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
    
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) 
        REFERENCES patients(patient_id) ON DELETE CASCADE,
    INDEX idx_appt_datetime (appointment_date, appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 6. REMINDER COMMUNICATIONS LOG
-- ----------------------------------------------------
CREATE TABLE reminder_logs (
    reminder_id VARCHAR(30) NOT NULL PRIMARY KEY,
    patient_id VARCHAR(20) NOT NULL,
    patient_name VARCHAR(100) NOT NULL,
    reminder_type ENUM('SMS', 'WhatsApp') NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_status ENUM('Sent', 'Delivered', 'Failed') NOT NULL DEFAULT 'Sent',
    message TEXT NOT NULL,
    
    CONSTRAINT fk_reminder_patient FOREIGN KEY (patient_id) 
        REFERENCES patients(patient_id) ON DELETE CASCADE,
    INDEX idx_reminder_status (delivery_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 7. MEDICINE INVENTORY LEDGER
-- ----------------------------------------------------
CREATE TABLE inventory (
    medicine_id VARCHAR(20) NOT NULL PRIMARY KEY,
    medicine_name VARCHAR(100) NOT NULL UNIQUE,
    quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    reorder_level INT NOT NULL DEFAULT 15 CHECK (reorder_level >= 0),
    supplier VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inventory_qty (quantity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------
-- 8. PRACTICE AUDIT LOGS (Compliance Tracking)
-- ----------------------------------------------------
CREATE TABLE audit_logs (
    log_id VARCHAR(40) NOT NULL PRIMARY KEY,
    user VARCHAR(50) NOT NULL,
    role VARCHAR(30) NOT NULL,
    action VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ====================================================================
-- POWER BI ANALYTIC READY VIEWS (Optimised Star-Schema Models)
-- ====================================================================

-- View A: Patient Demographics Evaluation
CREATE VIEW v_powerbi_patient_demographics AS
SELECT 
    patient_id, 
    gender, 
    age, 
    blood_group, 
    occupation,
    created_at,
    YEAR(created_at) AS registration_year,
    MONTHNAME(created_at) AS registration_month
FROM patients;

-- View B: Follow-up Compliance & Patient Recovery Rates
-- Tracks the average percentage increase in recovery (index * 10) by patient
CREATE VIEW v_powerbi_recovery_compliance AS
SELECT 
    c.patient_id,
    p.full_name AS patient_name,
    COUNT(c.consultation_id) AS total_visits,
    AVG(c.recovery_index * 10) AS average_recovery_percentage,
    MAX(c.visit_date) AS last_visit_date
FROM consultations c
JOIN patients p ON c.patient_id = p.patient_id
GROUP BY c.patient_id, p.full_name;

-- View C: Top remedies prescribing frequency
CREATE VIEW v_powerbi_remedy_utilization AS
SELECT 
    medicine_name,
    potency,
    COUNT(prescription_id) AS total_prescribed_volume
FROM prescriptions
GROUP BY medicine_name, potency;


-- ====================================================================
-- CLINICAL SEED DATA INSERTS (Homeopathic Case Scenarios)
-- ====================================================================

-- Inject Staff Users
INSERT INTO users (username, full_name, role, password_hash) VALUES
('doctor', 'Dr. Samuel Hahnemann', 'Doctor', '$2b$10$vW77qJ8iO5SgAclLzY.fF.H9R58bZ776WbI0nxe8/1t7t3D7/JjDq'), -- brypt password123
('assistant', 'John Kent', 'Assistant', '$2b$10$vW77qJ8iO5SgAclLzY.fF.H9R58bZ776WbI0nxe8/1t7t3D7/JjDq');

-- Inject Initial Patients Directory
INSERT INTO patients (patient_id, full_name, gender, age, dob, phone, alternate_phone, address, occupation, blood_group, email, emergency_contact, created_at) VALUES
('HC-1001', 'Arjun Sharma', 'Male', 34, '1992-04-12', '9876543210', '9876543211', 'Flat 402, Sunshine Apartments, Mumbai', 'Software Engineer', 'O+', 'arjun.sharma@gmail.com', 'Priyanka Sharma (Wife) - 9876543212', '2026-03-10 10:30:00'),
('HC-1002', 'Meera Nair', 'Female', 28, '1998-08-22', '8765432109', NULL, 'Sector 15, Vashi, Navi Mumbai', 'Teacher', 'A+', 'meera.nair@yahoo.com', 'Rajendran Nair (Father) - 8765432108', '2026-04-15 11:45:00'),
('HC-1003', 'Rohan Das', 'Male', 45, '1981-01-05', '7654321098', '7654321099', 'Chandi Chowk, Old Delhi', 'Business Owner', 'B+', 'rohan.das@dasbusiness.in', 'Suman Das (Brother) - 7654321097', '2026-05-01 09:15:00');

-- Inject Consultations
INSERT INTO consultations (consultation_id, patient_id, visit_date, visit_time, complaints, symptoms, duration_of_symptoms, history, family_history, lifestyle_notes, doctor_notes, recovery_index, created_at) VALUES
('CON-1001', 'HC-1001', '2026-03-10', '10:30:00', 'Severe acidity, heartburn after oily food, and flatulence. Chronic insomnia due to work stress.', 'Acid reflux, Burning retrosternal pain, Agitation, Restlessness, Insomnia, Worse at midnight', '6 months', 'Mild hyperacidity since college days.', 'Father has Type 2 Diabetes; Mother has Hypertension.', 'Sedentary job sitting 10+ hours. Drinks 4 cups of coffee daily.', 'Arsenicum Album is selected due to midnight aggravation.', 0, '2026-03-10 10:50:00'),
('CON-1002', 'HC-1001', '2026-03-25', '10:45:00', 'Acro-acidity reduced significantly. Sleeping patterns improving, but still experiences bloating.', 'Minor acid reflux, Abdominal bloating 1 hour after meals, Decreased midnight anxiety', '2 weeks', 'Refer to CON-1001.', 'Refer to CON-1001.', 'Reduced coffee to 2 cups.', 'Proceed with Lycopodium Clavatum for flatulence.', 6, '2026-03-25 11:00:00');

-- Inject Prescriptions
INSERT INTO prescriptions (prescription_id, consultation_id, patient_id, medicine_name, potency, dosage, frequency, duration_days, instructions, start_date, follow_up_date) VALUES
('PRX-1001', 'CON-1001', 'HC-1001', 'Arsenicum Album', '30C', '4 Pills', 'Twice Daily', 15, 'Before Meals', '2026-03-10', '2026-03-25'),
('PRX-1002', 'CON-1002', 'HC-1001', 'Lycopodium Clavatum', '200C', '4 Pills', 'Once Daily', 20, 'Empty Stomach Morning', '2026-03-25', '2026-04-14');

-- Inject Inventory
INSERT INTO inventory (medicine_id, medicine_name, quantity, reorder_level, supplier) VALUES
('MED-101', 'Arsenicum Album', 120, 20, 'HomeoSource India'),
('MED-102', 'Nux Vomica', 15, 25, 'Schwabe Laboratories'),
('MED-103', 'Lycopodium Clavatum', 80, 15, 'SBL Pvt Ltd');

-- Inject Audit Trails
INSERT INTO audit_logs (log_id, user, role, action, timestamp, details) VALUES
('LOG-801', 'doctor', 'Doctor', 'System Initialized', '2026-06-10 08:00:00', 'Database and schema initialized successfully.');
