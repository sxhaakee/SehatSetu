import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import QRScanner from '../components/QRScanner';
import { db } from '../config/firebase';
import type { ComplianceResult } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

export default function VerifierDashboard() {
    const { logout } = useAuth();
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<ComplianceResult | null>(null);
    const [error, setError] = useState('');

    const handleScan = async (qrId: string) => {
        try {
            setError('');
            const complianceResult = await db.checkCompliance(qrId);
            setResult(complianceResult);
            setScanning(false);
        } catch (err: unknown) {
            setError((err as Error).message || 'Failed to verify QR code');
            setScanning(false);
        }
    };

    const reset = () => {
        setResult(null);
        setError('');
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
            {/* Modern Header */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-amber-500 p-2.5 rounded-xl shadow-lg shadow-amber-500/20 text-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">Verify<span className="text-amber-500">Track</span></h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Official Portal</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-5 py-2 rounded-xl text-xs font-bold transition-all"
                    >
                        Sign Out
                    </button>
                </div>
            </nav>

            <div className="max-w-3xl mx-auto p-6 pb-20">
                <AnimatePresence mode="wait">
                    {!scanning && !result && !error && (
                        <motion.div
                            key="scan-prompt"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100 text-center pb-16 relative"
                        >
                            <div className="absolute top-0 w-full h-48 bg-slate-900 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/90 z-10" />
                                <img src="/images/banner-worker.png" className="w-full h-full object-cover opacity-30 mix-blend-overlay" />
                            </div>

                            <div className="relative z-20 pt-16 px-8">
                                <div className="w-24 h-24 bg-white rounded-[2rem] mx-auto shadow-xl flex items-center justify-center text-5xl mb-6">
                                    🏦
                                </div>
                                <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Compliance Check</h2>
                                <p className="text-slate-500 font-medium text-lg mb-10 max-w-md mx-auto leading-relaxed">
                                    Instantly verify patient health compliance for government benefits and loan eligibility.
                                </p>

                                <button
                                    onClick={() => setScanning(true)}
                                    className="px-10 py-5 bg-slate-900 hover:bg-amber-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center gap-3 mx-auto"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                                    Scan Customer QR
                                </button>

                                <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        Secure & Private Verification
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {scanning && (
                        <motion.div
                            key="scanner"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[3rem] shadow-2xl overflow-hidden p-8 border border-slate-100 max-w-md mx-auto"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-slate-900">Scanning...</h3>
                                <button onClick={() => setScanning(false)} className="bg-slate-100 p-2 rounded-full hover:bg-slate-200 transition-colors">✕</button>
                            </div>
                            <div className="rounded-[2rem] overflow-hidden border-4 border-amber-500/20 aspect-square relative shadow-inner">
                                <QRScanner
                                    onScan={handleScan}
                                    onCancel={() => setScanning(false)}
                                />
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/10 to-transparent animate-scan pointer-events-none" />
                            </div>
                            <p className="text-center text-slate-400 font-bold mt-6 text-sm">Align QR code within frame</p>
                        </motion.div>
                    )}

                    {error && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white rounded-[3rem] shadow-2xl p-10 text-center max-w-md mx-auto border border-red-100"
                        >
                            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-5xl text-red-500 font-black">!</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-800 mb-2">Scan Failed</h2>
                            <p className="text-slate-500 font-medium mb-8">{error}</p>
                            <button
                                onClick={reset}
                                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all"
                            >
                                Try Again
                            </button>
                        </motion.div>
                    )}

                    {result && (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100"
                        >
                            <div className={`p-10 text-center text-white ${result.status === 'GREEN' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                                <div className="w-32 h-32 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                                    <span className="text-6xl">{result.status === 'GREEN' ? '✓' : '✕'}</span>
                                </div>
                                <h2 className="text-5xl font-black mb-2 tracking-tight">
                                    {result.status === 'GREEN' ? 'APPROVED' : 'DENIED'}
                                </h2>
                                <p className="font-bold opacity-80 uppercase tracking-widest text-sm">
                                    {result.status === 'GREEN' ? 'Compliance Check Passed' : 'Compliance Check Failed'}
                                </p>
                            </div>

                            <div className="p-8 md:p-12">
                                <div className="text-center mb-8">
                                    <h3 className="text-3xl font-black text-slate-800">{result.fullName}</h3>
                                    <p className="text-slate-400 font-bold uppercase text-xs tracking-widest mt-1">Beneficiary Verification</p>
                                </div>

                                <div className="bg-slate-50 rounded-[2rem] p-8 space-y-4 border border-slate-100 mb-8">
                                    <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                                        <span className="text-slate-500 font-bold text-sm">Last Checkup</span>
                                        <span className="font-black text-slate-800">{result.lastCheckupDate || 'No Record'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                                        <span className="text-slate-500 font-bold text-sm">Days Elapsed</span>
                                        <span className={`font-black ${result.daysAgo !== null && result.daysAgo <= 30 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {result.daysAgo !== null ? `${result.daysAgo} Days` : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-bold text-sm">Action Status</span>
                                        <span className={`font-black px-3 py-1 rounded-lg text-xs uppercase tracking-wide ${result.isCompliant ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                            {result.isCompliant ? 'Eligible' : 'Not Eligible'}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {result.isCompliant ? (
                                        <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xl shadow-emerald-200 transition-all flex items-center justify-center gap-2">
                                            <span>✓</span> Authorize Benefits
                                        </button>
                                    ) : (
                                        <button className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xl shadow-rose-200 transition-all flex items-center justify-center gap-2">
                                            <span>✕</span> Reject Request
                                        </button>
                                    )}
                                    <button
                                        onClick={reset}
                                        className="w-full py-4 bg-white border-2 border-slate-100 hover:border-slate-300 text-slate-600 font-bold rounded-xl transition-all"
                                    >
                                        Scan Next Person
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
