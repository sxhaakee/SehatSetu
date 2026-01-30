import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAPBB4RYXsqFmW9Ein7gezeDB934fKAZ-4",
    authDomain: "arogya-31a6e.firebaseapp.com",
    projectId: "arogya-31a6e",
    storageBucket: "arogya-31a6e.firebasestorage.app",
    messagingSenderId: "548684939340",
    appId: "1:548684939340:web:a34c235f00a107480234e9",
    measurementId: "G-QHYEQRX90S"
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
