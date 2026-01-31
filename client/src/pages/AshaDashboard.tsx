import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import QRScanner from '../components/QRScanner';
import { db } from '../config/firebase';
import type { User, CheckupFormData, Checkup } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateAge } from '../lib/utils';
import { fetchLatestESP32Data, celsiusToFahrenheit, isDataRecent } from '../services/esp32Service';

interface InputField {
    label: string;
    unit: string;
    field: string;
    ph?: string;
    val?: string | number;
    col?: number;
    type?: string;
    inputMode?: string;
    readonly?: boolean;
}

import RegisterPatientModal from '../components/RegisterPatientModal';
import QRCardModal from '../components/QRCardModal';

export default function AshaDashboard() {
    const { logout, currentUser } = useAuth();
    const [scanning, setScanning] = useState(false);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showQRCard, setShowQRCard] = useState(false);
    const [registeredPatient, setRegisteredPatient] = useState<User | null>(null);
    const [patient, setPatient] = useState<User | null>(null);
    const [formData, setFormData] = useState<CheckupFormData>({
        userId: '',
        qrId: '',
        checkupDate: new Date(),
        vitalSigns: {
            bloodPressure: '',
            heartRate: '',
            oxygenLevel: '',
            temperature: '',
            weight: '',
            height: '',
            bmi: 0
        },
        symptoms: [],
        riskAssessment: { score: 0, level: 'low', factors: [] },
        notes: ''
    });
    const [success, setSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loadingESP32, setLoadingESP32] = useState(false);
    const [esp32LastRead, setEsp32LastRead] = useState<Date | null>(null);

    // Debug: log formData vital signs on every render
    // Debug logging removed

    const commonSymptoms = ['Fever', 'Cough', 'Headache', 'Body Pain', 'Weakness', 'Dizziness', 'Nausea', 'Shortness of Breath', 'Chills', 'Sore Throat'];

    const handleScan = async (qrId: string) => {
        if (!patient) {
            try {
                setScanning(false);
                const foundPatient = await db.getUserByQrId(qrId);

                if (foundPatient && foundPatient.role === 'patient') {
                    setPatient(foundPatient);
                    setFormData(prev => ({
                        ...prev,
                        userId: foundPatient.id,
                        qrId: foundPatient.qrId,
                        checkupDate: new Date(),
                        vitalSigns: {
                            bloodPressure: '', heartRate: '', oxygenLevel: '', temperature: '', weight: '', height: '', bmi: 0
                        },
                        symptoms: [],
                        notes: ''
                    }));
                } else {
                    alert('Patient not found or invalid QR');
                }
            } catch (error) {
                console.error('Error fetching patient:', error);
                alert('Error scanning QR code');
            }
        }
    };

    const handleInputChange = (field: string, value: string | number) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setFormData(prev => {
                const parentKey = parent as keyof CheckupFormData;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const parentData = prev[parentKey] as Record<string, any>;

                // Store as string to allow decimals and empty states during typing
                // We will convert to valid numbers on submit
                const newData = {
                    ...prev,
                    [parent]: {
                        ...parentData,
                        [child]: value
                    }
                };

                // Recalculate BMI if weight or height changes
                if (parent === 'vitalSigns' && (child === 'weight' || child === 'height')) {
                    // Use the current value for the field being edited, and existing state for the other
                    const wVal = child === 'weight' ? value : prev.vitalSigns.weight;
                    const hVal = child === 'height' ? value : prev.vitalSigns.height;

                    const w = Number(wVal);
                    const h = Number(hVal);

                    if (w > 0 && h > 0) {
                        const heightM = h / 100;
                        const bmi = parseFloat((w / (heightM * heightM)).toFixed(1));
                        newData.vitalSigns = { ...newData.vitalSigns, bmi };
                    } else {
                        newData.vitalSigns = { ...newData.vitalSigns, bmi: 0 };
                    }
                }
                return newData;
            });
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const toggleSymptom = (symptom: string) => {
        setFormData(prev => {
            const symptoms = prev.symptoms.includes(symptom)
                ? prev.symptoms.filter(s => s !== symptom)
                : [...prev.symptoms, symptom];
            return { ...prev, symptoms };
        });
    };

    const calculateRisk = () => {
        let score = 0;
        const factors = [];

        const sys = parseInt(formData.vitalSigns.bloodPressure.split('/')[0] || '120');
        const dia = parseInt(formData.vitalSigns.bloodPressure.split('/')[1] || '80');

        // Convert to numbers for comparisons
        const oxygenLevel = Number(formData.vitalSigns.oxygenLevel);
        const bmi = Number(formData.vitalSigns.bmi);

        if (sys > 140 || dia > 90) { score += 2; factors.push('Hypertension'); }
        if (oxygenLevel < 95 && oxygenLevel > 0) { score += 3; factors.push('Low SpO2'); }
        if (bmi > 30) { score += 1; factors.push('Obesity'); }
        if (formData.symptoms.length > 2) { score += 1; factors.push('Multiple Symptoms'); }

        let level: 'low' | 'moderate' | 'high' | 'critical' = 'low';
        if (score >= 5) level = 'critical';
        else if (score >= 3) level = 'high';
        else if (score >= 1) level = 'moderate';

        return { score, level, factors };
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!patient) return;
        setIsSubmitting(true);

        try {
            const risk = calculateRisk();
            const checkupData: Omit<Checkup, 'id' | 'createdAt'> = {
                userId: formData.userId,
                qrId: formData.qrId,
                conductedBy: currentUser?.id || 'unknown',
                conductedByName: currentUser?.personalInfo.fullName || 'ASHA Worker',
                checkupDate: formData.checkupDate,
                vitalSigns: {
                    ...formData.vitalSigns,
                    // Ensure numeric fields are actually numbers on submit
                    heartRate: Number(formData.vitalSigns.heartRate) || 0,
                    oxygenLevel: Number(formData.vitalSigns.oxygenLevel) || 0,
                    temperature: Number(formData.vitalSigns.temperature) || 0,
                    weight: Number(formData.vitalSigns.weight) || 0,
                    height: Number(formData.vitalSigns.height) || 0,
                    bmi: Number(formData.vitalSigns.bmi) || 0,
                },
                symptoms: formData.symptoms,
                notes: formData.notes,
                status: risk.level === 'critical' ? 'critical' : 'pending_review',
            };

            await db.createCheckup(checkupData);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setPatient(null);
                setFormData({
                    userId: '',
                    qrId: '',
                    checkupDate: new Date(),
                    vitalSigns: { bloodPressure: '', heartRate: '', oxygenLevel: '', temperature: '', weight: '', height: '', bmi: 0 },
                    symptoms: [],
                    riskAssessment: { score: 0, level: 'low', factors: [] },
                    notes: ''
                });
            }, 3000);
        } catch (error) {
            console.error('Error submitting checkup:', error);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const errorMessage = (error as any)?.message || 'Unknown error';
            alert(`Failed to submit checkup: ${errorMessage}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReadLiveData = async () => {
        setLoadingESP32(true);
        try {
            const data = await fetchLatestESP32Data();

            if (data) {
                // Check if data is recent (within last 2 minutes)
                if (!isDataRecent(data.timestamp)) {
                    const confirm = window.confirm(
                        'Sensor data is older than 2 minutes. The patient may not be wearing the sensors. Do you want to use this data anyway?'
                    );
                    if (!confirm) {
                        setLoadingESP32(false);
                        return;
                    }
                }

                // Convert temperature from Celsius to Fahrenheit for the form
                const tempF = celsiusToFahrenheit(data.temperature);

                // Auto-fill the form with ESP32 data
                setFormData(prev => ({
                    ...prev,
                    vitalSigns: {
                        ...prev.vitalSigns,
                        heartRate: data.heartRate,
                        oxygenLevel: data.spO2,
                        temperature: tempF,
                    }
                }));

                setEsp32LastRead(new Date(data.timestamp));

                // Show success feedback
                alert(`✅ Live data loaded!\n\nHeart Rate: ${data.heartRate} BPM\nSpO2: ${data.spO2}%\nTemperature: ${tempF}°F`);
            } else {
                alert('⚠️ No sensor data available.\n\nPlease ensure:\n- ESP32 is powered on\n- Sensors are connected\n- Firebase is syncing');
            }
        } catch (error) {
            console.error('Error fetching ESP32 data:', error);
            alert('❌ Failed to read sensor data.\n\nPlease check your connection and try again.');
        } finally {
            setLoadingESP32(false);
        }
    };

    // Sub-components
    const StatCard = ({ icon, val, label, subtext, color }: { icon: string; val: string; label: string; subtext: string; color: string }) => (
        <motion.div whileHover={{ y: -4 }} className="bg-white rounded-[20px] p-5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] border border-slate-50 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 rounded-full blur-[40px] transition-all group-hover:bg-${color}-500/10`} />
            <div className="flex justify-between items-start mb-2">
                <div className={`p-3 rounded-2xl bg-${color}-50 text-${color}-600 text-xl`}>{icon}</div>
                {subtext && <span className={`text-[10px] font-bold px-2 py-1 rounded-full bg-${color}-50 text-${color}-600`}>+2.4%</span>}
            </div>
            <div className="relative z-10">
                <h3 className="text-3xl font-black text-slate-800 tracking-tight">{val}</h3>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">{label}</p>
            </div>
        </motion.div>
    );

    const inputFields: InputField[] = [
        { label: 'Blood Pressure', unit: 'mmHg', field: 'vitalSigns.bloodPressure', ph: '120/80', col: 2 },
        { label: 'SpO2 Level', unit: '%', field: 'vitalSigns.oxygenLevel', ph: '98', type: 'text', inputMode: 'decimal' },
        { label: 'Heart Rate', unit: 'bpm', field: 'vitalSigns.heartRate', ph: '72', type: 'text', inputMode: 'decimal' },
        { label: 'Body Temp', unit: '°F', field: 'vitalSigns.temperature', ph: '98.6', type: 'text', inputMode: 'decimal' },
        { label: 'Weight', unit: 'kg', field: 'vitalSigns.weight', ph: '65', type: 'text', inputMode: 'decimal' },
        { label: 'Height', unit: 'cm', field: 'vitalSigns.height', ph: '170', type: 'text', inputMode: 'decimal' },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20 overflow-x-hidden selection:bg-emerald-200">
            {/* Bright, Modern Navigation (Glassmorphism) */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-emerald-500/20">A</div>
                        <div>
                            <h1 className="font-extrabold text-lg text-slate-900 leading-none tracking-tight">Arogya<span className="text-emerald-500">Track</span></h1>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ASHA Workspace</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-slate-600 hidden md:block">Hi, {currentUser?.personalInfo.fullName.split(' ')[0]}</span>
                        <button onClick={() => logout()} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold transition-all">
                            Log Out
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-10">
                <AnimatePresence mode="wait">

                    {/* DASHBOARD HERO & STATS */}
                    {!patient && !scanning && (
                        <motion.div
                            key="dashboard"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* World Class Hero Card */}
                            <div className="relative w-full h-[350px] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-emerald-900/10 group">
                                <img src="/images/banner-worker.png" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Hero" />
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 via-emerald-800/80 to-transparent mix-blend-multiply" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                                <div className="absolute bottom-0 left-0 p-10 md:p-14 max-w-2xl">
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-widest mb-6"
                                    >
                                        <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> Active Duty
                                    </motion.div>
                                    <h2 className="text-5xl md:text-6xl font-black text-white leading-[0.95] mb-6 tracking-tight">
                                        Empowering<br />Rural Health.
                                    </h2>
                                    <button
                                        onClick={() => setScanning(true)}
                                        className="bg-white text-emerald-900 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-emerald-50 transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center gap-3"
                                    >
                                        Scan Patient QR <span className="text-2xl">→</span>
                                    </button>
                                </div>
                            </div>

                            {/* Ultra Clean Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <StatCard icon="📊" val="12" label="Daily Checkups" subtext="+2" color="blue" />
                                <StatCard icon="⚡" val="98%" label="Coverage Rate" subtext="Top 5%" color="violet" />
                                <StatCard icon="🚨" val="04" label="Critical Cases" subtext="Action Req" color="rose" />
                            </div>

                            {/* Registration CTA */}
                            <div className="flex justify-center pt-4">
                                <button
                                    onClick={() => setShowRegisterModal(true)}
                                    className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-600 transition-all flex items-center gap-2"
                                >
                                    <span>➕</span> Register New Resident
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {showRegisterModal && (
                        <RegisterPatientModal
                            onClose={() => setShowRegisterModal(false)}
                            onSuccess={(newPatient) => {
                                setRegisteredPatient(newPatient);
                                setShowRegisterModal(false);
                                setShowQRCard(true);
                            }}
                        />
                    )}

                    {/* QR Card Modal */}
                    {showQRCard && registeredPatient && (
                        <QRCardModal
                            patient={registeredPatient}
                            onClose={() => {
                                setShowQRCard(false);
                                setRegisteredPatient(null);
                            }}
                        />
                    )}

                    {/* SCANNER OVERLAY */}
                    {scanning && (
                        <motion.div
                            key="scanner"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[60] bg-white/95 backdrop-blur-xl flex items-center justify-center p-4"
                        >
                            <div className="w-full max-w-md bg-white p-8 rounded-[3rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-100 relative">
                                <button onClick={() => setScanning(false)} className="absolute top-4 right-4 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors font-bold">✕</button>
                                <div className="text-center mb-8">
                                    <h3 className="text-2xl font-black text-slate-800">Scan ID</h3>
                                    <p className="text-slate-400 font-medium">Point camera at patient QR card</p>
                                </div>
                                <div className="rounded-[2rem] overflow-hidden border-4 border-slate-100 aspect-square relative">
                                    <QRScanner onScan={handleScan} onCancel={() => setScanning(false)} />
                                    {/* Scanner Overlay UI */}
                                    <div className="absolute inset-0 pointer-events-none border-[3rem] border-black/5" />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* PATIENT FORM COMPONENT */}
                    {patient && !success && (
                        <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
                            {/* Patient Ribbon */}
                            <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-emerald-100/50 mb-8 flex flex-wrap items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className="relative">
                                        <img src={patient.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${patient.personalInfo.fullName}&background=10b981&color=fff`} className="w-20 h-20 rounded-2xl object-cover shadow-lg" alt="" />
                                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">VALID</div>
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black text-slate-800 tracking-tight">{patient.personalInfo.fullName}</h2>
                                        <div className="flex items-center gap-4 text-sm font-bold text-slate-400 mt-1 uppercase tracking-wide">
                                            <span>{patient.personalInfo.gender}</span>
                                            <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                            <span>{calculateAge(patient.personalInfo.dateOfBirth)} YRS</span>
                                            <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                            <span>{patient.personalInfo.address.village}</span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setPatient(null)} className="px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl transition-colors">
                                    Cancel Session
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                {/* Vitals Section */}
                                <div className="lg:col-span-7 space-y-6">
                                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40 border border-slate-100">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-xl">🩺</div>
                                                <h3 className="text-xl font-black text-slate-800">Diagnostics</h3>
                                            </div>

                                            {/* ESP32 Read Live Data Button */}
                                            <button
                                                type="button"
                                                onClick={handleReadLiveData}
                                                disabled={loadingESP32}
                                                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                            >
                                                <span className="text-lg">{loadingESP32 ? '⏳' : '📡'}</span>
                                                {loadingESP32 ? 'Reading...' : 'Read Live Data'}
                                            </button>
                                        </div>

                                        {/* Show last reading timestamp */}
                                        {esp32LastRead && (
                                            <div className="mb-4 px-3 py-2 bg-emerald-50 rounded-xl">
                                                <p className="text-xs font-bold text-emerald-600">
                                                    📊 Last sensor reading: {esp32LastRead.toLocaleTimeString()} ({esp32LastRead.toLocaleDateString()})
                                                </p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-4">
                                            {inputFields.map((inp: InputField, idx) => {
                                                // Calculate value safely
                                                let inputValue: string | number = '';
                                                if (inp.readonly) {
                                                    inputValue = inp.val || 0;
                                                } else if (inp.field.includes('.')) {
                                                    const [parent, child] = inp.field.split('.');
                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                    const val = (formData as any)[parent][child];
                                                    // Preserve all values including 0 and empty strings during editing
                                                    inputValue = val !== undefined && val !== null ? String(val) : '';
                                                } else {
                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                    const val = (formData as any)[inp.field];
                                                    // Preserve all values including 0 and empty strings during editing
                                                    inputValue = val !== undefined && val !== null ? String(val) : '';
                                                }

                                                return (
                                                    <div key={idx} className={`${inp.col === 2 ? 'col-span-2' : ''} bg-slate-50 rounded-2xl p-1 focus-within:ring-2 ring-blue-500/20 transition-all`}>
                                                        <div className="px-4 pt-2 text-[10px] font-bold uppercase text-slate-400 tracking-wider">{inp.label}</div>
                                                        <div className="flex items-center px-4 pb-2">
                                                            <input
                                                                type="text"
                                                                inputMode={(inp.inputMode as any) || 'text'}
                                                                className="w-full bg-transparent font-black text-slate-700 text-lg outline-none placeholder:text-slate-300"
                                                                placeholder={inp.ph}
                                                                disabled={inp.readonly}
                                                                value={typeof inputValue === 'string' ? inputValue : String(inputValue || '')}
                                                                onChange={(e) => {
                                                                    if (!inp.readonly) {
                                                                        handleInputChange(inp.field, e.target.value);
                                                                    }
                                                                }}
                                                            />
                                                            <span className="text-xs font-bold text-slate-400">{inp.unit}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Symptoms & Actions */}
                                <div className="lg:col-span-5 space-y-6">
                                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40 border border-slate-100">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center text-xl">🤒</div>
                                            <h3 className="text-xl font-black text-slate-800">Observations</h3>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mb-6">
                                            {commonSymptoms.map(sym => (
                                                <button
                                                    key={sym}
                                                    type="button"
                                                    onClick={() => toggleSymptom(sym)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 relative z-10 ${formData.symptoms.includes(sym) ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/30' : 'bg-transparent border-slate-100 text-slate-500 hover:border-slate-200'}`}
                                                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                                                >
                                                    {sym}
                                                </button>
                                            ))}
                                        </div>
                                        <textarea
                                            value={formData.notes}
                                            onChange={e => handleInputChange('notes', e.target.value)}
                                            className="w-full bg-slate-50 border-0 rounded-2xl p-4 text-sm font-medium text-slate-600 outline-none focus:ring-2 focus:ring-amber-500/20 placeholder:text-slate-300 min-h-[120px] resize-none relative z-10"
                                            placeholder="Doctor's notes & observations..."
                                            style={{ pointerEvents: 'auto' }}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full py-6 rounded-[2rem] bg-slate-900 text-white font-black text-xl shadow-2xl shadow-slate-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                    >
                                        {isSubmitting ? 'Processing...' : 'Submit Report'} 🚀
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}

                    {/* SUCCESS MODAL */}
                    {success && (
                        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-3xl p-6">
                            <div className="text-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/40 text-white text-5xl"
                                >
                                    ✓
                                </motion.div>
                                <div>
                                    <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">SehatSetu</h1>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">ASHA WORKSPACE</p>
                                </div>
                                <h1 className="text-4xl font-black text-slate-900 mb-4">All Done!</h1>
                                <p className="text-slate-400 font-medium text-lg mb-8">Patient vitals securely uploaded to cloud.</p>
                                <button onClick={() => { setSuccess(false); setPatient(null); }} className="px-10 py-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-full transition-all">
                                    Next Patient
                                </button>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </main>
        </div>
    );
}
