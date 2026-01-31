import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../config/firebase';
import type { User, Checkup, Consultation } from '../types';
import { formatDate, calculateAge, getDaysAgo } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import RegisterPatientModal from '../components/RegisterPatientModal';
import ConsultationModal from '../components/ConsultationModal';
import CertificateModal from '../components/CertificateModal';
import QRScanner from '../components/QRScanner';

export default function DoctorDashboard() {
    const { logout, currentUser } = useAuth();
    const [patients, setPatients] = useState<User[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
    const [checkups, setCheckups] = useState<Checkup[]>([]);
    const [consultations, setConsultations] = useState<Consultation[]>([]);
    const [loading, setLoading] = useState(true);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showConsultationModal, setShowConsultationModal] = useState(false);
    const [showCertificateModal, setShowCertificateModal] = useState(false);
    const [scanning, setScanning] = useState(false);

    useEffect(() => {
        loadPatients();
    }, []);

    useEffect(() => {
        if (selectedPatient) {
            loadPatientHistory(selectedPatient.id);
        }
    }, [selectedPatient]);

    const loadPatients = async () => {
        try {
            const allPatients = await db.getAllPatients();
            setPatients(allPatients);
            if (allPatients.length > 0) {
                setSelectedPatient(allPatients[0]);
            }
        } catch (error) {
            console.error('Error loading patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadPatientHistory = async (userId: string) => {
        try {
            const [patientCheckups, patientConsultations] = await Promise.all([
                db.getCheckupsByUserId(userId),
                db.getConsultationsByUserId(userId),
            ]);
            setCheckups(patientCheckups);
            setConsultations(patientConsultations);
        } catch (error) {
            console.error('Error loading patient history:', error);
        }
    };

    const handleScan = async (qrId: string) => {
        setScanning(false);
        try {
            const patient = await db.getUserByQrId(qrId);
            if (patient && patient.role === 'patient') {
                setSelectedPatient(patient);
                // Reload patient history
                await loadPatientHistory(patient.id);
                // Add to patients list if not already there
                if (!patients.find(p => p.id === patient.id)) {
                    setPatients(prev => [patient, ...prev]);
                }
            } else {
                alert('Patient not found with QR ID: ' + qrId);
            }
        } catch (error) {
            console.error('Error scanning QR:', error);
            alert('Failed to find patient. Please try again.');
        }
    };

    const getVitalTrendData = () => {
        return checkups.slice(0, 5).reverse().map((checkup, index) => {
            const bpParts = checkup.vitalSigns.bloodPressure?.split('/') || [];
            const systolic = parseInt(bpParts[0]) || 0;
            const diastolic = parseInt(bpParts[1]) || 0;
            return {
                name: `Day ${index + 1}`,
                systolic,
                diastolic,
            };
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-slate-400 font-bold animate-pulse">Initializing Medical Portal...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20 selection:bg-blue-100">
            {/* Top Navigation Bar */}
            <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-600/20 text-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 tracking-tighter leading-none">SehatSetu</h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Doctor's Workspace</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-slate-600 hidden md:block">Dr. {currentUser?.personalInfo.fullName.split(' ')[0]}</span>
                        <button onClick={logout} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-5 py-2 rounded-xl text-xs font-bold transition-all">
                            Log Out
                        </button>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto p-6 space-y-8">
                {/* Hero Banner */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full bg-blue-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden flex items-center min-h-[220px]"
                >
                    <img src="/images/banner-doctor.png" alt="Medical Tech" className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay" />
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 via-blue-800/80 to-transparent" />
                    <div className="absolute -right-20 -top-20 w-96 h-96 bg-white/10 rounded-full blur-[80px]" />

                    <div className="relative z-10 max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/30 border border-blue-400/30 text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-4 backdrop-blur-md">
                            <span className="w-2 h-2 bg-blue-200 rounded-full animate-pulse" /> Live Dashboard
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight leading-[0.95]">Patient Analytics &<br />Remote Diagnosis</h2>
                        <p className="text-blue-100 text-lg font-medium max-w-xl leading-relaxed opacity-90">
                            AI-powered insights for rural healthcare management. Screen for high-risk patients and prescribe treatments instantly.
                        </p>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setScanning(true)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/30"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                </svg>
                                Scan Patient QR
                            </button>
                            <button
                                onClick={() => setShowRegisterModal(true)}
                                className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors"
                            >
                                + Register New Patient
                            </button>
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Patient List Sidebar */}
                    <div className="lg:col-span-4 xl:col-span-3">
                        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 p-6 sticky top-28 border border-slate-100/50 h-[500px] lg:h-[calc(100vh-140px)] flex flex-col">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="font-black text-xl text-slate-800 tracking-tight">Waitlist <span className="text-slate-300 ml-1">({patients.length})</span></h2>
                                <button className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-blue-50 hover:text-blue-500 transition-colors">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                </button>
                            </div>

                            <div className="space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                                {patients.map(patient => (
                                    <button
                                        key={patient.id}
                                        onClick={() => setSelectedPatient(patient)}
                                        className={`w-full text-left p-4 rounded-2xl transition-all group border ${selectedPatient?.id === patient.id
                                            ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-500/30'
                                            : 'bg-slate-50 hover:bg-white border-transparent hover:border-slate-200 hover:shadow-md'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <img
                                                    src={patient.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${patient.personalInfo.fullName}&background=random`}
                                                    alt={patient.personalInfo.fullName}
                                                    className="w-12 h-12 rounded-2xl object-cover shadow-sm bg-white"
                                                />
                                                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${patient.checkupCompliance.isCompliant ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-bold text-sm truncate mb-0.5 ${selectedPatient?.id === patient.id ? 'text-white' : 'text-slate-800'}`}>
                                                    {patient.personalInfo.fullName}
                                                </p>
                                                <p className={`text-[10px] font-medium uppercase tracking-wide truncate ${selectedPatient?.id === patient.id ? 'text-blue-200' : 'text-slate-400'}`}>
                                                    {calculateAge(patient.personalInfo.dateOfBirth)}Y • {patient.personalInfo.gender}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Patient Details */}
                    <div className="lg:col-span-8 xl:col-span-9 space-y-6">
                        <AnimatePresence mode="wait">
                            {selectedPatient ? (
                                <motion.div
                                    key={selectedPatient.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    {/* Patient Summary Card */}
                                    <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 p-8 border border-slate-100 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[10rem] -z-0" />

                                        <div className="flex flex-col md:flex-row items-start gap-8 relative z-10">
                                            <div className="relative">
                                                <img
                                                    src={selectedPatient.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${selectedPatient.personalInfo.fullName}&background=random`}
                                                    alt={selectedPatient.personalInfo.fullName}
                                                    className="w-32 h-32 rounded-[2rem] object-cover shadow-2xl border-4 border-white"
                                                />
                                                <div className="absolute -bottom-3 -right-3 bg-white px-3 py-1 rounded-full shadow-md text-xs font-black text-slate-800 border border-slate-100">
                                                    ID: {selectedPatient.qrId}
                                                </div>
                                            </div>

                                            <div className="flex-1 w-full">
                                                <div className="flex flex-wrap justify-between items-start mb-6">
                                                    <div>
                                                        <h2 className="text-4xl font-black text-slate-800 tracking-tight leading-none mb-2">
                                                            {selectedPatient.personalInfo.fullName}
                                                        </h2>
                                                        <div className="flex items-center gap-3">
                                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${selectedPatient.checkupCompliance.isCompliant
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-rose-100 text-rose-700'
                                                                }`}>
                                                                {selectedPatient.checkupCompliance.isCompliant ? '✓ Compliant' : '⚠ Action Required'}
                                                            </span>
                                                            <span className="text-slate-400 text-xs font-bold">Last Visit: {selectedPatient.checkupCompliance.lastCheckupDate ? getDaysAgo(selectedPatient.checkupCompliance.lastCheckupDate) + ' days ago' : 'Never'}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2 mt-4 md:mt-0">
                                                        <button
                                                            onClick={() => setShowConsultationModal(true)}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                                                        >
                                                            Start Consultation
                                                        </button>
                                                        <button
                                                            onClick={() => setShowCertificateModal(true)}
                                                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-3 rounded-xl font-bold transition-all"
                                                        >
                                                            Certificate
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    {[
                                                        { label: 'Blood Group', val: selectedPatient.personalInfo.bloodGroup || 'N/A' },
                                                        { label: 'Age / Sex', val: `${calculateAge(selectedPatient.personalInfo.dateOfBirth)} / ${selectedPatient.personalInfo.gender}` },
                                                        { label: 'Phone', val: selectedPatient.personalInfo.phoneNumber },
                                                        { label: 'Village', val: selectedPatient.personalInfo.address.village }
                                                    ].map((item, idx) => (
                                                        <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
                                                            <p className="font-bold text-slate-800">{item.val}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Charts & History Grid */}
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        {/* Vital Trends Chart */}
                                        {checkups.length > 0 ? (
                                            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 p-8 border border-slate-100">
                                                <div className="flex items-center justify-between mb-8">
                                                    <h3 className="font-black text-xl text-slate-800">BP Trend</h3>
                                                    <select className="bg-slate-50 border-none text-xs font-bold rounded-lg py-2 px-3 text-slate-500 outline-none">
                                                        <option>Last 7 Days</option>
                                                        <option>Last 30 Days</option>
                                                    </select>
                                                </div>
                                                <div className="h-[250px] w-full">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <BarChart data={getVitalTrendData()} barSize={20}>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} dy={10} />
                                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                                                            <Tooltip
                                                                cursor={{ fill: '#f1f5f9' }}
                                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                                            />
                                                            <Bar dataKey="systolic" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                                            <Bar dataKey="diastolic" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                                                        </BarChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="bg-white rounded-[2.5rem] shadow-sm p-8 flex items-center justify-center border-2 border-dashed border-slate-200">
                                                <p className="text-slate-400 font-bold">No vital trends available</p>
                                            </div>
                                        )}

                                        {/* History Feed */}
                                        <div className="space-y-6">
                                            <h3 className="font-black text-xl text-slate-800 ml-2">Medical Timeline</h3>

                                            {checkups.length === 0 && consultations.length === 0 ? (
                                                <p className="text-slate-400 text-center py-10">No history records found.</p>
                                            ) : (
                                                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                                    {checkups.map(checkup => (
                                                        <div key={checkup.id} className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex gap-4 hover:shadow-md transition-all group">
                                                            <div className="flex flex-col items-center gap-1 min-w-[3rem]">
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(checkup.checkupDate).split(',')[0]}</span>
                                                                <div className="w-0.5 h-full bg-slate-100 my-1 relative">
                                                                    <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full ring-2 ring-white ${checkup.status === 'critical' ? 'bg-red-500' : 'bg-emerald-400'}`} />
                                                                </div>
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex justify-between items-start">
                                                                    <h4 className="font-bold text-slate-800">Routine Checkup</h4>
                                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${checkup.status === 'critical' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                                                                        {checkup.status}
                                                                    </span>
                                                                </div>

                                                                <div className="grid grid-cols-3 gap-2 mt-3">
                                                                    <div className="bg-slate-50 p-2 rounded-xl">
                                                                        <div className="text-[9px] text-slate-400 font-bold uppercase">BP</div>
                                                                        <div className="text-xs font-bold text-slate-700">{checkup.vitalSigns.bloodPressure}</div>
                                                                    </div>
                                                                    <div className="bg-slate-50 p-2 rounded-xl">
                                                                        <div className="text-[9px] text-slate-400 font-bold uppercase">SpO2</div>
                                                                        <div className="text-xs font-bold text-slate-700">{checkup.vitalSigns.oxygenLevel || 0}%</div>
                                                                    </div>
                                                                    <div className="bg-slate-50 p-2 rounded-xl">
                                                                        <div className="text-[9px] text-slate-400 font-bold uppercase">HR</div>
                                                                        <div className="text-xs font-bold text-slate-700">{checkup.vitalSigns.heartRate || 0}</div>
                                                                    </div>
                                                                </div>

                                                                {checkup.symptoms.length > 0 && (
                                                                    <div className="mt-3 flex flex-wrap gap-1">
                                                                        {checkup.symptoms.map(s => (
                                                                            <span key={s} className="px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold border border-amber-100">{s}</span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}

                                                    {consultations.map(consultation => (
                                                        <div key={consultation.id} className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex gap-4 hover:shadow-md transition-all">
                                                            <div className="flex flex-col items-center gap-1 min-w-[3rem]">
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(consultation.consultationDate).split(',')[0]}</span>
                                                                <div className="w-0.5 h-full bg-slate-100 my-1 relative">
                                                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-white" />
                                                                </div>
                                                            </div>
                                                            <div className="flex-1">
                                                                <h4 className="font-bold text-slate-800">Doctor Consultation</h4>
                                                                <p className="text-xs text-blue-500 font-bold uppercase tracking-wide mt-1">Diagnosis</p>
                                                                <p className="text-sm font-medium text-slate-600 mt-1 italic">"{consultation.diagnosis}"</p>

                                                                {consultation.prescriptions.length > 0 && (
                                                                    <div className="mt-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                                                                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Rx Prescribed</p>
                                                                        <ul className="space-y-1">
                                                                            {consultation.prescriptions.map((p, i) => (
                                                                                <li key={i} className="text-xs font-bold text-slate-700 flex justify-between">
                                                                                    <span>{p.medicineName}</span>
                                                                                    <span className="text-slate-400">{p.dosage}</span>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    </div>
                                                                )}

                                                                {consultation.prescriptionDocUrl && (
                                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                                        {consultation.prescriptionDocUrl.split(',').map((url, i) => (
                                                                            <a
                                                                                key={i}
                                                                                href={url}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-200 transition-colors"
                                                                            >
                                                                                <span>📄 View Doc {i + 1}</span>
                                                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                                                </svg>
                                                                            </a>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="h-full flex items-center justify-center p-10">
                                    <div className="text-center">
                                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <span className="text-4xl">👨‍⚕️</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">Select a Patient</h3>
                                        <p className="text-slate-400 mt-2">Choose a patient from the waitlist to view history and start consultation.</p>
                                    </div>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {showRegisterModal && (
                <RegisterPatientModal
                    onClose={() => setShowRegisterModal(false)}
                    onSuccess={(newUser) => {
                        alert(`Successfully registered ${newUser.personalInfo.fullName}`);
                        loadPatients();
                    }}
                />
            )}

            {showConsultationModal && selectedPatient && (
                <ConsultationModal
                    patient={selectedPatient}
                    onClose={() => setShowConsultationModal(false)}
                    onSuccess={() => {
                        if (selectedPatient) {
                            loadPatientHistory(selectedPatient.id);
                        }
                    }}
                />
            )}

            {showCertificateModal && selectedPatient && (
                <CertificateModal
                    patient={selectedPatient}
                    doctorName={`Dr. ${currentUser?.personalInfo.fullName || 'Doctor'}`}
                    onClose={() => setShowCertificateModal(false)}
                />
            )}

            {scanning && (
                <QRScanner
                    onScan={handleScan}
                    onCancel={() => setScanning(false)}
                />
            )}
        </div>
    );
}
