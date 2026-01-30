import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const ruralImages = [
    "https://images.unsplash.com/photo-1623941000802-38fadd46a6f4?q=80&w=2000&auto=format&fit=crop", // Vibrant Fields
    "https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80", // Village Life
    "https://images.unsplash.com/photo-1588058365815-c96ac30ee309?q=80&w=2000&auto=format&fit=crop"  // Smiling Woman
];

export default function Login() {
    const roles = {
        WORKER: {
            color: 'from-emerald-500 to-teal-600',
            bg: 'bg-emerald-50',
            border: 'border-emerald-200',
            icon: '👩‍⚕️',
            title: 'ASHA',
            subtitle: 'Community Health',
            desc: "Empowering rural health, one visit at a time.",
            email: 'asha@arogya.in'
        },
        DOCTOR: {
            color: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50',
            border: 'border-blue-200',
            icon: '👨‍⚕️',
            title: 'Medical Officer',
            subtitle: 'Clinical Expert',
            desc: "Advanced diagnosis and patient care management.",
            email: 'doc@arogya.in'
        },
        VERIFIER: {
            color: 'from-amber-500 to-orange-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200',
            icon: '🧐',
            title: 'Verifier',
            subtitle: 'Service Provider',
            desc: "Authenticating benefits and ensuring compliance.",
            email: 'ration@arogya.in'
        },
        PATIENT: {
            color: 'from-rose-500 to-pink-600',
            bg: 'bg-rose-50',
            border: 'border-rose-200',
            icon: '🏥',
            title: 'Patient Portal',
            subtitle: 'Personal Records',
            desc: "Access your health history and upcoming visits.",
            email: 'patient@arogya.in'
        }
    };

    const [role, setRole] = useState<'WORKER' | 'DOCTOR' | 'VERIFIER' | 'PATIENT'>('WORKER');
    const [email, setEmail] = useState(roles['WORKER'].email);
    const [password, setPassword] = useState('password');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [bgIndex, setBgIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setBgIndex((prev) => (prev + 1) % ruralImages.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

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
        setEmail(roles[r].email);
        setPassword('password');
    };

    return (
        <div className="min-h-screen bg-white flex relative overflow-hidden font-sans text-slate-800">
            {/* Background Carousel - Full Screen */}
            <div className="absolute inset-0 z-0 bg-slate-100">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={bgIndex}
                        src={ruralImages[bgIndex]}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="w-full h-full object-cover scale-105"
                    />
                </AnimatePresence>
                {/* Bright white overlay */}
                <div className="absolute inset-0 bg-white/30 backdrop-blur-sm lg:backdrop-blur-none lg:bg-gradient-to-r lg:from-white/95 lg:via-white/80 lg:to-transparent" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row h-screen items-center justify-center lg:justify-start px-4 sm:px-8">

                {/* Left Side: Login Form (Floating Card Style) */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-lg bg-white/80 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 relative overflow-hidden"
                >
                    {/* Decorative Blob */}
                    <div className={`absolute top-[-50%] right-[-50%] w-full h-full bg-gradient-to-br ${roles[role].color} opacity-5 blur-[100px] rounded-full pointer-events-none`} />

                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-2xl shadow-lg ring-4 ring-emerald-50 text-white font-bold">
                                A
                            </div>
                            <span className="text-sm font-bold tracking-widest text-slate-400 uppercase">National Health Mission</span>
                        </div>
                        <h1 className="text-6xl font-black text-slate-900 tracking-tight leading-none mb-2">
                            Arogya<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Track</span>
                        </h1>
                        <p className="text-lg text-slate-500 font-medium">Next Gen Rural Healthcare Logistics</p>
                    </div>

                    {/* Role Tabs */}
                    <div className="grid grid-cols-4 gap-2 mb-8 p-1.5 bg-slate-100 rounded-2xl">
                        {(Object.keys(roles) as Array<keyof typeof roles>).map((r) => (
                            <button
                                key={r}
                                onClick={() => selectRole(r)}
                                className={`relative flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-300 ${role === r ? 'bg-white shadow-sm scale-100' : 'text-slate-400 hover:text-slate-600 scale-95'} `}
                            >
                                <span className="text-2xl mb-1 filter drop-shadow-sm">{roles[r].icon}</span>
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${role === r ? 'text-slate-800' : ''} `}>{r}</span>
                            </button>
                        ))}
                    </div>

                    {/* Animated Role Title */}
                    <motion.div
                        key={role}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <h2 className="text-2xl font-bold text-slate-800">{roles[role].title}</h2>
                        <p className="text-sm text-slate-500">{roles[role].desc}</p>
                    </motion.div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Secure ID</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl px-4 py-4 text-slate-900 font-bold outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-slate-300"
                                placeholder="user@arogya.in"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl px-4 py-4 text-slate-900 font-bold outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-slate-300"
                                placeholder="••••••••"
                            />
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl flex items-center gap-2"
                                >
                                    ⚠️ {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-5 rounded-2xl font-black text-lg text-white shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] ${loading ? 'bg-slate-300 cursor-wait' : `bg-gradient-to-r ${roles[role].color}`
                                } `}
                        >
                            {loading ? "Authenticating..." : "Login"}
                        </button>
                    </form>

                    <div className="mt-6 flex justify-between text-xs font-bold text-slate-400 px-2">
                        <span className="cursor-pointer hover:text-emerald-600">Forgot Password?</span>
                        <span>Help & Support</span>
                    </div>
                </motion.div>

                {/* Right Side: Empty to show background */}
                <div className="hidden lg:block w-1/2"></div>
            </div>
        </div>
    );
}
