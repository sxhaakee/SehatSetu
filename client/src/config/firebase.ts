import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where,
  serverTimestamp,
  Timestamp,
  increment
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { User, Checkup, Consultation, ComplianceResult } from '../types';
import { getComplianceStatus, getDaysAgo } from '../lib/utils';

// Firebase Configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  databaseURL: "https://arogya-fallback-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const firestore = getFirestore(app);
export const storage = getStorage(app);

// Helper to check if valid config exists
const isFirebaseConfigured = () => {
  return !!firebaseConfig.apiKey;
};

// ========== STORAGE HELPERS ==========
export const uploadFile = async (file: File, path: string): Promise<string> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing');
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

// ========== WRAPPED FIRESTORE SERVICE ==========

export const db = {
  // Get user by QR ID
  getUserByQrId: async (qrId: string): Promise<User | null> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const usersRef = collection(firestore, 'users');
    const q = query(usersRef, where('qrId', '==', qrId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) return null;
    
    const docData = querySnapshot.docs[0].data();
    return { id: querySnapshot.docs[0].id, ...docData } as User;
  },
  
  // Get user by ID (Auth UID)
  getUserById: async (userId: string): Promise<User | null> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const docRef = doc(firestore, 'users', userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() } as User;
  },
  
  // Create checkup
  createCheckup: async (checkupData: Omit<Checkup, 'id' | 'createdAt'>): Promise<string> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    // 1. Add checkup document
    const checkupWithTimestamp = {
      ...checkupData,
      checkupDate: checkupData.checkupDate instanceof Date ? checkupData.checkupDate : new Date(), // Firebase handles Dates usually, or convert to Timestamp
      createdAt: serverTimestamp(), 
    };
    
    const docRef = await addDoc(collection(firestore, 'checkups'), checkupWithTimestamp);

    // 2. Update user compliance
    const userRef = doc(firestore, 'users', checkupData.userId);
    await updateDoc(userRef, {
      'checkupCompliance.lastCheckupDate': serverTimestamp(),
      'checkupCompliance.isCompliant': true,
      'checkupCompliance.totalCheckups': increment(1),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  },
  
  // Get checkups for user
  getCheckupsByUserId: async (userId: string): Promise<Checkup[]> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const q = query(collection(firestore, 'checkups'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        checkupDate: (data.checkupDate as Timestamp)?.toDate() || new Date(), 
        createdAt: (data.createdAt as Timestamp)?.toDate(),
      } as Checkup;
    }).sort((a, b) => b.checkupDate.getTime() - a.checkupDate.getTime());
  },
  
  // Create consultation
  createConsultation: async (consultationData: Omit<Consultation, 'id' | 'createdAt'>): Promise<string> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const consultationWithTimestamp = {
      ...consultationData,
      consultationDate: consultationData.consultationDate instanceof Date ? consultationData.consultationDate : new Date(),
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(firestore, 'consultations'), consultationWithTimestamp);
    return docRef.id;
  },
  
  // Get consultations for user
  getConsultationsByUserId: async (userId: string): Promise<Consultation[]> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const q = query(collection(firestore, 'consultations'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        consultationDate: (data.consultationDate as Timestamp)?.toDate() || new Date(),
        createdAt: (data.createdAt as Timestamp)?.toDate(),
      } as Consultation;
    }).sort((a, b) => b.consultationDate.getTime() - a.consultationDate.getTime());
  },
  
  // Check compliance (for verifiers)
  checkCompliance: async (qrId: string): Promise<ComplianceResult> => {
    // 1. Get user by QR
    const user = await db.getUserByQrId(qrId);
    if (!user) throw new Error('User not found');

    // 2. Calculate logic locally
    const lastCheckupDate = user.checkupCompliance?.lastCheckupDate 
      ? (user.checkupCompliance.lastCheckupDate as unknown as Timestamp).toDate() 
      : undefined;

    const daysAgo = getDaysAgo(lastCheckupDate);
    const status = getComplianceStatus(lastCheckupDate);

    // 3. Log verification
    addDoc(collection(firestore, 'verifications'), {
      userId: user.id,
      qrId: user.qrId,
      verificationDate: serverTimestamp(),
      complianceStatus: status === 'GREEN',
      result: status
    }).catch(e => console.error("Audit log failed", e)); 

    return {
      fullName: user.personalInfo.fullName,
      isCompliant: status === 'GREEN',
      lastCheckupDate: lastCheckupDate?.toLocaleDateString(),
      daysAgo,
      status,
    };
  },
  
  // Create new patient record
  createPatientRecord: async (patientData: Omit<User, 'id'>): Promise<string> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');
    const docRef = await addDoc(collection(firestore, 'users'), {
        ...patientData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    });
    return docRef.id;
  },

  getAllPatients: async (): Promise<User[]> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');

    const q = query(collection(firestore, 'users'), where('role', '==', 'patient'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      const lastCheckup = data.checkupCompliance?.lastCheckupDate;
      
      return { 
        id: doc.id, 
        ...data,
        checkupCompliance: {
          ...data.checkupCompliance,
          lastCheckupDate: lastCheckup ? (lastCheckup as Timestamp).toDate() : undefined
        }
      } as User;
    });
  },

  // Add a new consultation
  addConsultation: async (consultationData: Omit<Consultation, 'id' | 'createdAt'>): Promise<string> => {
    if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');
    const docRef = await addDoc(collection(firestore, 'consultations'), {
      ...consultationData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  // Update patient profile
  updatePatientProfile: async (userId: string, updates: Partial<User['personalInfo']>): Promise<void> => {
     if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');
     const userRef = doc(firestore, 'users', userId);
     await updateDoc(userRef, {
        'personalInfo': updates,
        'updatedAt': serverTimestamp()
     });
  },

  // Admin Analytics
  getSystemAnalytics: async () => {
      if (!isFirebaseConfigured()) throw new Error('Firebase credentials missing in .env');
      
      // Real implementation would use aggregation queries or counters
      // For now, we fetch snapshots which is expensive but fine for MVP
      const [usersSnap, checkupsSnap, consultationsSnap] = await Promise.all([
          getDocs(collection(firestore, 'users')),
          getDocs(collection(firestore, 'checkups')),
          getDocs(collection(firestore, 'consultations'))
      ]);

      const users = usersSnap.docs.map(d => d.data() as User);
      const checkups = checkupsSnap.docs.map(d => d.data() as Checkup);
      
      const criticalCases = checkups.filter(c => c.status === 'critical').length;
      
      return {
          totalPatients: users.filter(u => u.role === 'patient').length,
          totalDoctors: users.filter(u => u.role === 'doctor').length,
          totalVerifiers: users.filter(u => u.role === 'verifier').length,
          totalAshas: users.filter(u => u.role === 'asha_worker').length,
          totalCheckups: checkups.length,
          totalConsultations: consultationsSnap.size,
          criticalCases
      };
  }
};
