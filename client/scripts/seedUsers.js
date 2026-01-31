import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

// Configuration for 'arogya-fallback-2026'
const firebaseConfig = {
    apiKey: "AIzaSyCUBrdm8XUUocvCyaCMaWVRxwAUIihq0V4",
    authDomain: "arogya-fallback-2026.firebaseapp.com",
    projectId: "arogya-fallback-2026",
    storageBucket: "arogya-fallback-2026.firebasestorage.app",
    messagingSenderId: "212839528044",
    appId: "1:212839528044:web:369c4d3c95ceaf8fc34a49"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const users = [
    {
        email: 'asha@arogya.in',
        password: 'password123',
        role: 'asha_worker',
        name: 'Asha Sharma',
        personalInfo: {
            fullName: 'Asha Sharma',
            phoneNumber: '+919999999991',
            dateOfBirth: new Date('1990-01-01'),
            gender: 'female',
            address: {
                village: 'Rampur',
                district: 'Mangalore',
                state: 'Karnataka',
                pincode: '575001'
            }
        }
    },
    {
        email: 'doctor@arogya.in',
        password: 'password123',
        role: 'doctor',
        name: 'Dr. Shakeeb',
        personalInfo: {
            fullName: 'Dr. Shakeeb',
            phoneNumber: '+919999999992',
            dateOfBirth: new Date('1985-05-15'),
            gender: 'male',
            address: {
                village: 'Mangalore City',
                district: 'Mangalore',
                state: 'Karnataka',
                pincode: '575003'
            }
        }
    },
    {
        email: 'verifier@arogya.in',
        password: 'password123',
        role: 'verifier',
        name: 'Ration Shop 01',
        verifierType: 'ration_shop',
        personalInfo: {
            fullName: 'Ration Shop Owner',
            phoneNumber: '+919999999993',
            dateOfBirth: new Date('1980-08-20'),
            gender: 'male',
            address: {
                village: 'Rampur',
                district: 'Mangalore',
                state: 'Karnataka',
                pincode: '575001'
            }
        }
    }
];

const seed = async () => {
    console.log("🌱 Starting database seeding...");

    for (const u of users) {
        try {
            console.log(`Creating user: ${u.email}...`);
            let uid;

            try {
                const userCredential = await createUserWithEmailAndPassword(auth, u.email, u.password);
                uid = userCredential.user.uid;
                console.log(`✅ Auth created with UID: ${uid}`);
            } catch (authError) {
                if (authError.code === 'auth/email-already-in-use') {
                    console.log(`⚠️ User already exists in Auth, skipping creation...`);
                    // We can't get UID easily without admin SDK or logging in, 
                    // skipping Firestore update for now if auth exists to avoid complexity.
                    continue;
                } else {
                    throw authError;
                }
            }

            // Create Firestore Profile
            await setDoc(doc(db, "users", uid), {
                email: u.email,
                role: u.role,
                isActive: true,
                personalInfo: u.personalInfo,
                ...(u.verifierType ? { verifierType: u.verifierType } : {}),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            console.log(`✅ Firestore profile created for ${u.role}`);

        } catch (error) {
            console.error(`❌ Failed to create ${u.email}:`, error.message);
        }
    }

    console.log("\n✨ Seeding complete! You can now log in.");
    process.exit(0);
};

seed();
