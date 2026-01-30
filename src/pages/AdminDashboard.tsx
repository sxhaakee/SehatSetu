import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../config/firebase';
import { motion, AnimatePresence } from 'framer-motion';
import RegisterPatientModal from '../components/RegisterPatientModal';
import DigitalIDCard from '../components/DigitalIDCard'; // We will create this
import type { User } from '../types';

export default function AdminDashboard() {
    const { logout, currentUser } = useAuth();
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [createdUser, setCreatedUser] = useState<User | null>(null);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const data = await db.getSystemAnalytics();
            setAnalytics(data);
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
            {/* Admin Nav */}
            <nav className="sticky top-0 z-50 bg-slate-900 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-xl font-bold">⚙️</div>
                        <div>
                            <h1 className="font-black text-xl tracking-tight">System Admin</h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Control Center</p>
                        </div>
                    </div>
                    <button onClick={logout} className="bg-slate-800 hover:bg-slate-700 px-5 py-2 rounded-xl text-xs font-bold transition-all">
                        Log Out
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6 space-y-8">
                {/* Analytics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard label="Total Patients" value={analytics?.totalPatients || 0} icon="👥" color="blue" />
                    <StatCard label="Active Doctors" value={analytics?.totalDoctors || 0} icon="👨‍⚕️" color="emerald" />
                    <StatCard label="ASHA Workers" value={analytics?.totalAshas || 0} icon="👩‍⚕️" color="amber" />
                    <StatCard label="Critical Cases" value={analytics?.criticalCases || 0} icon="🚨" color="rose" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Quick Actions */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                        <h2 className="text-2xl font-black text-slate-900 mb-6">User Management</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <ActionCard
                                title="Register Patient"
                                desc="Create new patient ID"
                                icon="👤"
                                onClick={() => setShowRegisterModal(true)}
                            />
                            <ActionCard
                                title="Register Doctor"
                                desc="Onboard verified doctor"
                                icon="🩺"
                                onClick={() => alert('Doctor registration flow would go here')}
                            />
                            <ActionCard
                                title="Register ASHA"
                                desc="Add field worker"
                                icon="🎒"
                                onClick={() => alert('ASHA registration flow would go here')}
                            />
                            <ActionCard
                                title="Add Verifier"
                                desc="School/Ration shop"
                                icon="store"
                                onClick={() => alert('Verifier registration flow would go here')}
                            />
                        </div>
                    </div>

                    {/* System Status */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                        <h2 className="text-2xl font-black text-slate-900 mb-6">System Health</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="font-bold text-emerald-900">Database Connection</span>
                                </div>
                                <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">HEALTHY</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-xl border border-blue-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                    <span className="font-bold text-blue-900">Storage Service</span>
                                </div>
                                <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">ONLINE</span>
                            </div>
                            <div className="mt-6 pt-6 border-t border-slate-100">
                                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Total Interactions</h3>
                                <div className="flex items-end gap-2">
                                    <span className="text-4xl font-black text-slate-800">
                                        {(analytics?.totalCheckups || 0) + (analytics?.totalConsultations || 0)}
                                    </span>
                                    <span className="text-sm font-bold text-slate-400 mb-1.5">records processed</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Digital ID Card Modal */}
                <AnimatePresence>
                    {createdUser && (
                        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-white p-2 rounded-3xl max-w-sm w-full relative"
                            >
                                <button
                                    onClick={() => setCreatedUser(null)}
                                    className="absolute -top-12 right-0 text-white font-bold hover:opacity-80"
                                >
                                    Close ✕
                                </button>
                                <DigitalIDCard user={createdUser} />
                                <div className="p-4 flex gap-3">
                                    <button onClick={() => window.print()} className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-colors">
                                        🖨 Print / Save PDF
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {showRegisterModal && (
                    <RegisterPatientModal
                        onClose={() => setShowRegisterModal(false)}
                        onSuccess={(newUser) => {
                            setCreatedUser(newUser);
                            // Refresh analytics
                            loadAnalytics();
                        }}
                    />
                )}

            </main>
        </div>
    );
}

const StatCard = ({ label, value, icon, color }: any) => (
    <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden group hover:scale-[1.02] transition-transform">
        <div className={`absolute top-0 right-0 p-4 opacity-10 text-6xl grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500`}>
            {icon}
        </div>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4 bg-${color}-50 text-${color}-500 group-hover:bg-${color}-500 group-hover:text-white transition-colors`}>
            {icon}
        </div>
        <h3 className="text-4xl font-black text-slate-800 mb-1">{value}</h3>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
);

const ActionCard = ({ title, desc, icon, onClick }: any) => (
    <button onClick={onClick} className="w-full text-left p-6 rounded-2xl bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 hover:shadow-lg transition-all group">
        <div className="flex items-center justify-between mb-2">
            <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{icon}</span>
            <span className="text-slate-300 group-hover:text-slate-800 transition-colors">→</span>
        </div>
        <h3 className="font-black text-slate-800">{title}</h3>
        <p className="text-xs font-medium text-slate-400">{desc}</p>
    </button>
);
