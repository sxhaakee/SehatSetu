import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCUBrdm8XUUocvCyaCMaWVRxwAUIihq0V4",
    authDomain: "arogya-fallback-2026.firebaseapp.com",
    projectId: "arogya-fallback-2026",
    storageBucket: "arogya-fallback-2026.firebasestorage.app",
    messagingSenderId: "212839528044",
    appId: "1:212839528044:web:369c4d3c95ceaf8fc34a49",
    databaseURL: "https://arogya-fallback-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
    measurementId: ""
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// Enable offline persistence for Firestore
enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled
        // in one tab at a time.
        console.warn("Persistence failed: Multiple tabs open");
    } else if (err.code === 'unimplemented') {
        // The current browser does not support all of the
        // features required to enable persistence
        console.warn("Persistence failed: Browser not supported");
    }
});

export const auth = getAuth(app);
export { db, analytics };
