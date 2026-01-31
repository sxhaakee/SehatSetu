import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, Heart, ClipboardList, ShieldCheck, ChevronRight, Smartphone, Lock, Mail } from 'lucide-react';

export default function Login() {
    const roles = {
        WORKER: {
            color: 'from-emerald-500 to-teal-600',
            bg: 'bg-emerald-50/50',
            accent: 'emerald',
            icon: <ClipboardList className="w-6 h-6" />,
            title: 'ASHA Worker',
            desc: "Community Health Logistics"
        },
        DOCTOR: {
            color: 'from-blue-600 to-indigo-600',
            bg: 'bg-blue-50/50',
            accent: 'blue',
            icon: <Stethoscope className="w-6 h-6" />,
            title: 'Medical Officer',
            desc: "Clinical Management Portal"
        },
        VERIFIER: {
            color: 'from-amber-500 to-orange-600',
            bg: 'bg-amber-50/50',
            accent: 'amber',
            icon: <ShieldCheck className="w-6 h-6" />,
            title: 'Verifier',
            desc: "Service & Compliance Check"
        },
        PATIENT: {
            color: 'from-rose-500 to-pink-600',
            bg: 'bg-rose-50/50',
            accent: 'rose',
            icon: <Heart className="w-6 h-6" />,
            title: 'Patient',
            desc: "Personal Health Records"
        }
    };

    const [role, setRole] = useState<'WORKER' | 'DOCTOR' | 'VERIFIER' | 'PATIENT'>('WORKER');
    const [email, setEmail] = useState('asha@arogya.in');
    const [password, setPassword] = useState('password');
    const { login, loginWithPhone, verifyOTP } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Phone auth state
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [confirmationResult, setConfirmationResult] = useState<any>(null);
    const [resendTimer, setResendTimer] = useState(0);

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            setError('');
            await login(email, password);
            navigate('/dashboard');
        } catch (err: unknown) {
            console.error("Login Error:", err);
            const authError = err as { code?: string; message: string };
            if (authError.code === 'auth/invalid-credential') setError("Invalid credentials. Please try again.");
            else setError("Login failed: " + (authError.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    };

    const selectRole = (r: keyof typeof roles) => {
        setRole(r);
        if (r === 'WORKER') setEmail('asha@arogya.in');
        if (r === 'DOCTOR') setEmail('doc@arogya.in');
        if (r === 'VERIFIER') setEmail('ration@arogya.in');
        if (r === 'PATIENT') setEmail('patient@arogya.in');
        setPassword('password');

        // Reset phone auth state
        setOtpSent(false);
        setOtp('');
        setPhoneNumber('');
        setError('');
    };

    const handleSendOTP = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const fullPhone = `+91${phoneNumber}`;
            const result = await loginWithPhone(fullPhone);
            setConfirmationResult(result);
            setOtpSent(true);
            setResendTimer(60);
        } catch (err: any) {
            console.error('Error sending OTP:', err);
            setError(err.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await verifyOTP(confirmationResult, otp);
            navigate('/dashboard');
        } catch (err: any) {
            console.error('Error verifying OTP:', err);
            setError(err.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendTimer > 0) return;
        await handleSendOTP({ preventDefault: () => { } } as FormEvent);
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center font-sans overflow-hidden">
            {/* 1. Background Image with Premium Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/images/bg-login-v2.png"
                    className="w-full h-full object-cover"
                    alt="Background"
                />
                {/* Gradient Overlay for Text Readability & Mood */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/40 via-slate-900/60 to-slate-900/80 backdrop-blur-[2px]" />
            </div>

            {/* 2. Glass Card Container */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 w-full max-w-5xl h-[85vh] m-4 bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl overflow-hidden grid lg:grid-cols-2 ring-1 ring-white/50"
            >

                {/* Left Panel: Form Section */}
                <div className="flex flex-col h-full bg-white/50 p-8 sm:p-12 relative overflow-y-auto">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-500/20">
                            S
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                                Sehat<span className="text-emerald-600">Setu</span>
                            </h1>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">National Health Mission</p>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
                            <p className="text-slate-500">Please select your role to continue.</p>
                        </div>

                        {/* Role Selector - Pills */}
                        <div className="flex p-1 bg-slate-100/80 rounded-2xl mb-8 overflow-x-auto no-scrollbar gap-1">
                            {(Object.keys(roles) as Array<keyof typeof roles>).map((r) => (
                                <button
                                    key={r}
                                    onClick={() => selectRole(r)}
                                    className={`flex-1 min-w-[80px] py-2.5 px-2 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 ${role === r
                                        ? 'bg-white text-slate-900 shadow-md transform scale-100 ring-1 ring-black/5'
                                        : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                                        }`}
                                >
                                    <span className={role === r ? `text-${roles[role].accent}-600` : ''}>
                                        {roles[r].icon}
                                    </span>
                                    {r}
                                </button>
                            ))}
                        </div>

                        {/* Dynamic Form Content */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={role}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {role === 'PATIENT' ? (
                                    <form onSubmit={otpSent ? handleVerifyOTP : handleSendOTP} className="space-y-6">
                                        {!otpSent ? (
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mobile Number</label>
                                                <div className="relative group">
                                                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
                                                    <div className="absolute left-12 top-1/2 -translate-y-1/2 w-px h-6 bg-slate-200" />
                                                    <span className="absolute left-[3.5rem] top-1/2 -translate-y-1/2 font-bold text-slate-500">+91</span>
                                                    <input
                                                        type="tel"
                                                        value={phoneNumber}
                                                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-24 pr-4 py-4 font-bold text-slate-900 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all placeholder:text-slate-300"
                                                        placeholder="98765 43210"
                                                        maxLength={10}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center ml-1">
                                                    <label className="text-xs font-bold text-slate-500 uppercase">One Time Password</label>
                                                    <button type="button" onClick={() => setOtpSent(false)} className="text-xs font-bold text-rose-500 hover:underline">Change Number</button>
                                                </div>
                                                <input
                                                    type="text"
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-slate-900 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all placeholder:text-slate-300"
                                                    placeholder="••••••"
                                                    maxLength={6}
                                                    required
                                                    autoFocus
                                                />
                                                <p className="text-xs text-center text-slate-400 mt-2">
                                                    Unsent OTP? <button type="button" onClick={handleResendOTP} disabled={resendTimer > 0} className="font-bold text-rose-600 hover:text-rose-700 disabled:text-slate-400">{resendTimer > 0 ? `Wait ${resendTimer}s` : 'Resend'}</button>
                                                </p>
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className={`w-full py-4 rounded-2xl bg-gradient-to-r ${roles[role].color} text-white font-bold shadow-xl shadow-rose-500/20 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed`}
                                        >
                                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (
                                                <>
                                                    {otpSent ? 'Verify & Access' : 'Send Secure Code'}
                                                    <ChevronRight className="w-5 h-5" />
                                                </>
                                            )}
                                        </button>
                                    </form>
                                ) : (
                                    <form onSubmit={handleLogin} className="space-y-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Secure ID</label>
                                                <div className="relative group">
                                                    <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-${roles[role].accent}-500 transition-colors`} />
                                                    <input
                                                        type="email"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        className={`w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 font-bold text-slate-900 outline-none focus:border-${roles[role].accent}-500 focus:ring-4 focus:ring-${roles[role].accent}-500/10 transition-all placeholder:text-slate-300`}
                                                        placeholder="user@sehatsetu.in"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Password</label>
                                                <div className="relative group">
                                                    <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-${roles[role].accent}-500 transition-colors`} />
                                                    <input
                                                        type="password"
                                                        value={password}
                                                        onChange={(e) => setPassword(e.target.value)}
                                                        className={`w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 font-bold text-slate-900 outline-none focus:border-${roles[role].accent}-500 focus:ring-4 focus:ring-${roles[role].accent}-500/10 transition-all placeholder:text-slate-300`}
                                                        placeholder="••••••••"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {error && (
                                            <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold flex items-center gap-2 border border-red-100 animate-shake">
                                                ⚠️ {error}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className={`w-full py-4 rounded-2xl bg-gradient-to-r ${roles[role].color} text-white font-bold shadow-xl shadow-${roles[role].accent}-500/20 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed`}
                                        >
                                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (
                                                <>
                                                    Login to {roles[role].title}
                                                    <ChevronRight className="w-5 h-5" />
                                                </>
                                            )}
                                        </button>
                                    </form>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-slate-400 font-medium">
                            By accessing this portal, you agree to the <a href="#" className="text-slate-600 hover:text-slate-900 underline">Terms of Service</a> & <a href="#" className="text-slate-600 hover:text-slate-900 underline">Privacy Policy</a>
                            <br /><span className="opacity-50 mt-1 block">This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy" className="hover:underline">Privacy Policy</a> and <a href="https://policies.google.com/terms" className="hover:underline">Terms of Service</a> apply.</span>
                        </p>
                    </div>
                </div>

                {/* Right Panel: Feature Showcase */}
                <div className="hidden lg:flex flex-col relative overflow-hidden bg-slate-900 text-white p-12 justify-between">
                    {/* Background blob for decoration */}
                    <div className={`absolute -top-[20%] -right-[20%] w-[150%] h-[150%] bg-gradient-to-br ${roles[role].color} opacity-20 blur-[100px] rounded-full pointer-events-none transition-all duration-1000`} />
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-bold backdrop-blur-md mb-6">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            System Operational
                        </div>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={role}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4 }}
                            >
                                <h2 className="text-4xl font-black leading-tight mb-4">{roles[role].desc}</h2>
                                <p className="text-lg text-white/70">Secure, reliable, and compliant access for authorized {roles[role].title.toLowerCase()}s only.</p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="relative z-10 grid grid-cols-2 gap-4">
                        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                            <div className="text-2xl font-bold mb-1">99.9%</div>
                            <div className="text-xs text-white/50 uppercase tracking-widest font-bold">Uptime</div>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                            <div className="text-2xl font-bold mb-1">AES-256</div>
                            <div className="text-xs text-white/50 uppercase tracking-widest font-bold">Encryption</div>
                        </div>
                    </div>
                </div>

            </motion.div>
        </div>
    );
}
