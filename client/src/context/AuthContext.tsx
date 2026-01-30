import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import type { User, UserRole, AuthContextType } from '../types';
import { auth, db } from '../config/firebase';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch full user data from Firestore
                try {
                    const userData = await db.getUserById(firebaseUser.uid);
                    if (userData) {
                        setCurrentUser(userData);
                        setUserRole(userData.role);
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error);
                }
            } else {
                setCurrentUser(null);
                setUserRole(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email: string, password: string) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const userData = await db.getUserById(userCredential.user.uid);
        if (userData) {
            setCurrentUser(userData);
            setUserRole(userData.role);
        }
    };

    const logout = async () => {
        await signOut(auth);
        setCurrentUser(null);
        setUserRole(null);
    };

    const loginWithPhone = async (phoneNumber: string) => {
        // Import required Firebase Phone Auth modules
        const { RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');

        // Setup reCAPTCHA verifier if not already initialized
        if (!(window as any).recaptchaVerifier) {
            (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                size: 'invisible',
                callback: () => {
                    // reCAPTCHA solved
                }
            });
        }

        const appVerifier = (window as any).recaptchaVerifier;
        const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
        return confirmationResult;
    };

    const verifyOTP = async (confirmationResult: any, otp: string) => {
        const userCredential = await confirmationResult.confirm(otp);

        // Try to find existing patient by phone number
        const phoneNumber = userCredential.user.phoneNumber;
        if (phoneNumber) {
            // Query Firestore for user with this phone number
            const { collection, query, where, getDocs } = await import('firebase/firestore');
            const { getFirestore } = await import('firebase/firestore');
            const firestore = getFirestore();

            // Normalize phone number: Firebase returns "+919876543210", we need to check both formats
            // Remove +91 prefix to get just the 10 digits
            const normalizedPhone = phoneNumber.replace(/^\+91/, '');

            const usersRef = collection(firestore, 'users');

            // Try to find by both formats
            const q1 = query(usersRef, where('personalInfo.phoneNumber', '==', phoneNumber)); // Full format +919876543210
            const q2 = query(usersRef, where('personalInfo.phoneNumber', '==', normalizedPhone)); // Just 9876543210

            const [querySnapshot1, querySnapshot2] = await Promise.all([
                getDocs(q1),
                getDocs(q2)
            ]);

            const querySnapshot = !querySnapshot1.empty ? querySnapshot1 : querySnapshot2;

            if (!querySnapshot.empty) {
                // Patient exists - use their existing record
                const existingUser = querySnapshot.docs[0];
                const userData = { id: existingUser.id, ...existingUser.data() } as User;

                setCurrentUser(userData);
                setUserRole(userData.role);
            } else {
                // New user - this shouldn't happen for patients
                // Patients should be registered by ASHA workers first
                throw new Error('Patient record not found. Please contact an ASHA worker for registration.');
            }
        }
    };

    const value: AuthContextType = {
        currentUser,
        userRole,
        login,
        loginWithPhone,
        verifyOTP,
        logout,
        loading,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
