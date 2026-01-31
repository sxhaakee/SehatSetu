import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './i18n/config'; // Initialize i18n
import { seedUsers } from './seed'

// Seed default users in development
if (import.meta.env.DEV) {
    const hasSeeded = localStorage.getItem('arogya_seeded_v1');
    if (!hasSeeded) {
        seedUsers().then(() => {
            localStorage.setItem('arogya_seeded_v1', 'true');
            // Reload to clear any auth state/listeners from the seeding process
            window.location.reload();
        }).catch(console.error);
    }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)
