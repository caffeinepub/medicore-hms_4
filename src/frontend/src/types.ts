export type AppUserRole = "patient" | "doctor" | "nurse" | "family";

export interface DemoUser {
  id: string;
  name: string;
  role: AppUserRole;
  specialty?: string;
  patientId?: string;
  authorizedPatientId?: string;
  avatarInitials: string;
}

export interface Patient {
  id: string;
  userId: string;
  mrn: string;
  name: string;
  dob: string;
  gender: string;
  bloodType: string;
  address: string;
  phone: string;
  email: string;
  emergencyContact: { name: string; phone: string; relationship: string };
  insuranceId: string;
  assignedDoctorId: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  dateTime: string;
  status: "scheduled" | "confirmed" | "completed" | "cancelled";
  type: string;
  notes: string;
  location: string;
}

export interface Medication {
  id: string;
  patientId: string;
  prescriberId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "cancelled";
  instructions: string;
}

export interface VitalReading {
  id: string;
  patientId: string;
  recorderId: string;
  timestamp: string;
  heartRate: number;
  systolic: number;
  diastolic: number;
  temperature: number;
  oxygenSaturation: number;
  weight: number;
}

export interface LabResult {
  id: string;
  patientId: string;
  orderedBy: string;
  testName: string;
  date: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: "pending" | "final" | "corrected";
  category: string;
  flag: "high" | "low" | "normal";
}

export interface Condition {
  id: string;
  patientId: string;
  recordingDoctorId: string;
  icdCode: string;
  displayName: string;
  onsetDate: string;
  clinicalStatus: "active" | "resolved" | "inactive";
  severity: "mild" | "moderate" | "severe";
}

export interface CarePlan {
  id: string;
  patientId: string;
  authorId: string;
  title: string;
  description: string;
  goals: string[];
  activities: {
    description: string;
    status: "planned" | "in-progress" | "completed";
  }[];
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "cancelled";
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  authorId: string;
  date: string;
  noteType: "progress" | "discharge" | "consult" | "procedure";
  text: string;
}

export interface ConsentGrant {
  id: string;
  patientId: string;
  granteeUserId: string;
  granteeEmail: string;
  granteeName: string;
  grantedAt: string;
  revokedAt: string;
  scope: "all" | "appointments" | "medications" | "vitals" | "labs";
  active: boolean;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  timestamp: string;
  details: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: "appointment" | "medication" | "lab" | "general";
  read: boolean;
  timestamp: string;
}

export interface AppData {
  patients: Patient[];
  appointments: Appointment[];
  medications: Medication[];
  vitals: VitalReading[];
  labResults: LabResult[];
  conditions: Condition[];
  carePlans: CarePlan[];
  clinicalNotes: ClinicalNote[];
  consentGrants: ConsentGrant[];
  auditLog: AuditEntry[];
  notifications: Notification[];
}

export type PageName =
  | "dashboard"
  | "patients"
  | "patient-detail"
  | "appointments"
  | "medications"
  | "vitals"
  | "lab-results"
  | "clinical-notes"
  | "care-plans"
  | "consent"
  | "audit-log"
  | "notifications";
