import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useReactToPrint } from 'react-to-print';
import type { User } from '../types';
import { formatDate, calculateAge } from '../lib/utils';
import { QRCodeSVG } from 'qrcode.react';

interface CertificateModalProps {
    patient: User;
    doctorName: string;
    onClose: () => void;
}

export default function CertificateModal({ patient, doctorName, onClose }: CertificateModalProps) {
    const [type, setType] = useState<'sick-leave' | 'fitness'>('sick-leave');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [remarks, setRemarks] = useState('');

    const printRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `${patient.personalInfo.fullName}_Certificate`,
        pageStyle: `
            @page {
                size: A4;
                margin: 0;
            }
            @media print {
                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
        `
    });

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2rem] shadow-2xl w-full max-w-6xl h-[92vh] flex overflow-hidden"
            >
                {/* Controls Sidebar */}
                <div className="w-1/3 bg-slate-50 border-r border-slate-200 p-8 flex flex-col overflow-y-auto">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-black text-slate-800">Generate Certificate</h2>
                        <button onClick={onClose} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors font-bold">✕</button>
                    </div>

                    <div className="space-y-6 flex-1">
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Certificate Type</label>
                            <div className="flex gap-2 p-1 bg-white rounded-xl border border-slate-200">
                                <button
                                    onClick={() => setType('sick-leave')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${type === 'sick-leave' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    Sick Leave
                                </button>
                                <button
                                    onClick={() => setType('fitness')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${type === 'fitness' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    Medical Fitness
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 transition-colors"
                                />
                            </div>
                            {type === 'sick-leave' && (
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">End Date</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Remarks / Diagnosis</label>
                            <textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium h-32 resize-none outline-none focus:border-blue-500 transition-colors"
                                placeholder="Enter reason for leave or fitness details..."
                            />
                        </div>
                    </div>

                    <button
                        onClick={handlePrint}
                        className="w-full bg-slate-800 text-white py-4 rounded-xl font-bold shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2 mt-8"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        Print Certificate
                    </button>
                </div>

                {/* Preview Area */}
                <div className="flex-1 bg-slate-200 p-8 overflow-y-auto flex items-center justify-center">
                    <div ref={printRef} className="bg-white w-[210mm] min-h-[297mm] p-[15mm] shadow-2xl relative">
                        {/* Watermark */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                            <img src="/logo-dark.png" className="w-[150mm]" />
                        </div>

                        {/* Valid Content */}
                        <div className="relative border-4 border-double border-slate-800 h-full p-12 flex flex-col justify-between">

                            {/* Header */}
                            <div className="text-center border-b-2 border-slate-800 pb-6">
                                <h1 className="text-4xl font-serif font-black text-slate-900 tracking-wider mb-2">MEDICAL CERTIFICATE</h1>
                                <p className="text-sm font-bold uppercase tracking-[0.3em] text-slate-500">Government of India • Ministry of Health</p>
                            </div>

                            {/* Body */}
                            <div className="flex-1 py-12 space-y-8 font-serif text-lg leading-relaxed text-slate-800">
                                <div className="flex justify-between text-sm font-sans font-bold text-slate-600 mb-8">
                                    <p>Certificate ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                                    <p>Date: {formatDate(new Date().toISOString())}</p>
                                </div>

                                <p>
                                    This is to certify that <strong>{patient.personalInfo.fullName}</strong>,
                                    aged <strong>{calculateAge(patient.personalInfo.dateOfBirth)}</strong> years,
                                    residing at <strong>{patient.personalInfo.address.village}</strong>, has been under my medical supervision.
                                </p>

                                {type === 'sick-leave' ? (
                                    <>
                                        <p>
                                            He/She is suffering from <strong>{remarks || '_____________________'}</strong> and is
                                            advised rest for a period of <strong>{Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} days</strong>
                                            w.e.f <strong>{formatDate(startDate)}</strong> to <strong>{formatDate(endDate)}</strong>.
                                        </p>
                                        <p>
                                            He/She is advised to abstain from duty/school during this period.
                                        </p>
                                    </>
                                ) : (
                                    <p>
                                        He/She has been examined by me on <strong>{formatDate(startDate)}</strong> and found
                                        medically <strong>FIT / UNFIT</strong> to resume duty/attend school.
                                        <br />
                                        <br />
                                        <strong>Remarks:</strong> {remarks || 'None'}
                                    </p>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="mt-auto">
                                <div className="flex justify-between items-end mb-8">
                                    <div className="text-center">
                                        <div className="bg-white p-2 border border-slate-200 inline-block mb-2">
                                            <QRCodeSVG value={`https://arogyatrack.gov.in/verify/${patient.qrId}`} size={80} level="H" />
                                        </div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Scan to Verify</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="h-16 mb-2">
                                            {/* Digital Signature Placeholder */}
                                            <span className="font-dancing-script text-3xl text-blue-900">{doctorName}</span>
                                        </div>
                                        <p className="font-bold text-slate-900 uppercase tracking-wide border-t border-slate-400 pt-2 px-8">Signature of Medical Officer</p>
                                        <p className="text-xs font-bold text-slate-500 mt-1">Reg. No: PMC/2024/8892</p>
                                    </div>
                                </div>

                                <div className="border-t-2 border-slate-800 pt-4 text-center">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        This is a digitally generated document valid under IT Act 2000.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
