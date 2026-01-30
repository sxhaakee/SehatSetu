import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth } from './config/firebase'; // Adjust import path as needed, using the exported firestore instance inside db object? No, db is a wrapper. I need raw firestore.
// Actually, config/firebase exports `auth` but `firestore` is not exported directly, only `db` wrapper.
// I should verify src/config/firebase.ts exports.
// It exports: 
// export const auth = getAuth(app);
// const firestore = getFirestore(app);
// It does NOT export firestore. I need to modify it or just re-initialize it here or rely on specific exports.
// Attempting to re-initialize might be safe since it returns the same instance for the app.
import { getFirestore } from 'firebase/firestore';

const firestore = getFirestore(auth.app);

const users = [
    {
        email: 'asha@arogya.in',
        password: 'password',
        role: 'asha_worker',
        name: 'Anita Devi',
        qrId: 'ASHA001'
    },
    {
        email: 'doc@arogya.in',
        password: 'password',
        role: 'doctor',
        name: 'Dr. Rajesh Kumar',
        qrId: 'DOC001'
    },
    {
        email: 'ration@arogya.in',
        password: 'password',
        role: 'verifier',
        name: 'Ration Shop #124',
        qrId: 'VER001'
    },
    {
        email: 'patient@arogya.in',
        password: 'password',
        role: 'patient',
        name: 'Ramesh Singh',
        qrId: 'PAT001-QR'
    }
];

export const seedUsers = async () => {
    console.log("Seeding users...");
    for (const u of users) {
        try {
            console.log(`Processing ${u.email}...`);
            let userCredential;
            try {
                // Try creating
                userCredential = await createUserWithEmailAndPassword(auth, u.email, u.password);
                console.log(`Created user ${u.email}`);
            } catch (e: unknown) {
                const err = e as { code?: string };
                if (err.code === 'auth/email-already-in-use') {
                    console.log(`User ${u.email} exists, signing in to update profile...`);
                    userCredential = await signInWithEmailAndPassword(auth, u.email, u.password);
                } else {
                    console.error(`Error creating ${u.email}:`, e);
                    continue;
                }
            }

            if (!userCredential) continue;

            const uid = userCredential.user.uid;
            const docRef = doc(firestore, 'users', uid);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                const userData = {
                    id: uid,
                    qrId: u.qrId,
                    personalInfo: {
                        fullName: u.name,
                        dateOfBirth: new Date('1980-01-01'), // Dummy
                        gender: 'male',
                        phoneNumber: '9876543210',
                        address: {
                            village: 'Rampur',
                            district: 'Patna',
                            state: 'Bihar',
                            pincode: '800001'
                        }
                    },
                    role: u.role,
                    isActive: true,
                    checkupCompliance: {
                        isCompliant: false,
                        totalCheckups: 0
                    },
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                };
                
                // For verifier, maybe fewer fields needed, but sticking to User interface for now
                await setDoc(docRef, userData);
                console.log(`Created Firestore profile for ${u.email}`);
            } else {
                console.log(`Firestore profile for ${u.email} already exists.`);
            }

        } catch (err) {
            console.error(`Failed to process ${u.email}:`, err);
        }
    }
    console.log("Seeding complete.");
};
