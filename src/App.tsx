import { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Landing from './pages/Landing';
import AshaDashboard from './pages/AshaDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import VerifierDashboard from './pages/VerifierDashboard';
import PatientPortal from './pages/PatientPortal';
import AdminDashboard from './pages/AdminDashboard'; // New import

// Protected Route Component
function ProtectedRoute({ children, allowedRole }: { children: ReactNode; allowedRole?: string }) {
    const { currentUser, userRole, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/" replace />;
    }

    if (allowedRole && userRole !== allowedRole) {
        // Simple redirect if wrong role, ideally show 403 or role specific message
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
}

// Dashboard Router (redirects based on role)
function DashboardRouter() {
    const { userRole } = useAuth();

    if (userRole === 'asha_worker') return <Navigate to="/asha" replace />;
    if (userRole === 'doctor') return <Navigate to="/doctor" replace />;
    if (userRole === 'verifier') return <Navigate to="/verifier" replace />;
    if (userRole === 'patient') return <Navigate to="/patient" replace />;
    if (userRole === 'admin') return <Navigate to="/admin" replace />;

    return <Navigate to="/" replace />;
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <DashboardRouter />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/asha"
                        element={
                            <ProtectedRoute allowedRole="asha_worker">
                                <AshaDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/doctor"
                        element={
                            <ProtectedRoute allowedRole="doctor">
                                <DoctorDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/verifier"
                        element={
                            <ProtectedRoute allowedRole="verifier">
                                <VerifierDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/patient"
                        element={
                            <ProtectedRoute allowedRole="patient">
                                <PatientPortal />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
