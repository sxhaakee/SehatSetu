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

    const value: AuthContextType = {
        currentUser,
        userRole,
        login,
        logout,
        loading,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
