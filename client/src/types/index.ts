// User Roles
export type UserRole = 'patient' | 'asha_worker' | 'doctor' | 'verifier' | 'admin';

// User Interface
export interface User {
  id: string;
  qrId: string;
  personalInfo: {
    fullName: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other';
    bloodGroup?: string;
    aadharNumber?: string; // Encrypted
    phoneNumber: string;
    address: {
      street?: string;
      village: string;
      district: string;
      state: string;
      pincode: string;
    };
    photoUrl?: string;
  };
  emergencyContact?: {
    name: string;
    relation: string;
    phone: string;
  };
  role: UserRole;
  isActive: boolean;
  checkupCompliance: {
    lastCheckupDate?: Date;
    isCompliant: boolean;
    totalCheckups: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Vital Signs
export interface VitalSigns {
  bloodPressure: string; // e.g., "120/80"
  heartRate: string | number; // Allow string during editing, converted to number on submit
  temperature: string | number;
  weight: string | number;
  height: string | number;
  bmi: number; // Calculated, always a number
  oxygenLevel: string | number;
}

// Checkup Interface
export interface Checkup {
  id: string;
  userId: string;
  qrId: string;
  conductedBy: string; // ASHA worker ID
  conductedByName: string;
  checkupDate: Date;
  location?: {
    latitude: number;
    longitude: number;
  };
  vitalSigns: VitalSigns;
  symptoms: string[];
  notes?: string;
  status: 'pending_review' | 'reviewed' | 'critical';
  reviewedByDoctor?: string;
  createdAt: Date;
}

// Prescription
export interface Prescription {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

// Lab Test
export interface LabTest {
  testName: string;
  result?: string;
  normalRange?: string;
  date?: Date;
}

// Consultation Interface
export interface Consultation {
  id: string;
  userId: string;
  qrId: string;
  checkupId?: string; // Reference to checkup
  doctorId: string;
  doctorName: string;
  hospitalName: string;
  consultationDate: Date;
  diagnosis: string;
  prescriptions: Prescription[];
  labTests: LabTest[];
  followUpDate?: Date;
  notes?: string;
  prescriptionDocUrl?: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: Date;
}

// Verification Interface
export interface Verification {
  id: string;
  userId: string;
  qrId: string;
  verifiedBy: string; // Verifier ID
  verifierType: 'ration_shop' | 'school' | 'loan_provider' | 'other';
  verificationDate: Date;
  complianceStatus: boolean;
  lastCheckupDate?: Date;
  serviceType: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
}

// Compliance Check Result
export interface ComplianceResult {
  fullName: string;
  isCompliant: boolean;
  lastCheckupDate?: string;
  daysAgo: number | null;
  status: 'GREEN' | 'RED';
}

// Auth Context
export interface AuthContextType {
  currentUser: User | null;
  userRole: UserRole | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithPhone: (phoneNumber: string) => Promise<any>; // Returns ConfirmationResult
  verifyOTP: (confirmationResult: any, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

// Form Data Types
export interface CheckupFormData {
  userId: string;
  qrId: string;
  checkupDate: Date;
  vitalSigns: VitalSigns;
  symptoms: string[];
  riskAssessment: {
    score: number;
    level: 'low' | 'moderate' | 'high' | 'critical';
    factors: string[];
  };
  notes: string;
}

export interface ConsultationFormData {
  diagnosis: string;
  prescriptions: Prescription[];
  labTests: Omit<LabTest, 'result' | 'date'>[];
  followUpDate?: Date;
  notes: string;
  uploadedDocs?: string[]; // URLs from Filebase
}
