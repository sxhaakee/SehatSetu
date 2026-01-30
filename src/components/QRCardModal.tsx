import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useReactToPrint } from 'react-to-print';
import QRCode from 'react-qr-code';
import type { User } from '../types';
import { formatDate, calculateAge } from '../lib/utils';

interface QRCardModalProps {
    patient: User;
    onClose: () => void;
}

export default function QRCardModal({ patient, onClose }: QRCardModalProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: cardRef,
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-black text-white">Digital Health Card Generated</h2>
                            <p className="text-white/80 text-sm font-medium mt-1">Patient successfully registered</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all flex items-center justify-center text-white"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Card Preview & Print Area */}
                <div className="p-8 bg-slate-50 flex items-center justify-center">
                    <div
                        ref={cardRef}
                        className="bg-white w-full max-w-2xl p-8 rounded-[2rem] shadow-2xl border-4 border-emerald-500"
                        style={{ pageBreakAfter: 'always' }}
                    >
                        {/* Government Header */}
                        <div className="border-b-4 border-emerald-500 pb-6 mb-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <img
                                        src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
                                        className="h-16 opacity-80"
                                        alt="Government Emblem"
                                    />
                                    <div>
                                        <h1 className="text-2xl font-black text-slate-900">ArogyaTrack</h1>
                                        <p className="text-sm font-bold text-emerald-600 uppercase tracking-wide">Digital Health ID</p>
                                        <p className="text-xs text-slate-500 font-medium">Ministry of Health & Family Welfare</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                                        VERIFIED
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Patient Information */}
                        <div className="grid grid-cols-3 gap-6 mb-6">
                            {/* Photo Section */}
                            <div className="col-span-1">
                                <img
                                    src={patient.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${patient.personalInfo.fullName}&background=random&size=200`}
                                    alt={patient.personalInfo.fullName}
                                    className="w-full aspect-square rounded-2xl object-cover shadow-lg border-4 border-slate-100"
                                />
                            </div>

                            {/* Details Section */}
                            <div className="col-span-2 space-y-3">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 leading-tight">{patient.personalInfo.fullName}</h2>
                                    <p className="text-sm font-bold text-emerald-600 mt-1">ID: {patient.qrId}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-50 p-3 rounded-xl">
                                        <div className="text-xs font-bold text-slate-400 uppercase">Date of Birth</div>
                                        <div className="text-sm font-bold text-slate-900">{formatDate(patient.personalInfo.dateOfBirth)}</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-xl">
                                        <div className="text-xs font-bold text-slate-400 uppercase">Age</div>
                                        <div className="text-sm font-bold text-slate-900">{calculateAge(patient.personalInfo.dateOfBirth)} Years</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-xl">
                                        <div className="text-xs font-bold text-slate-400 uppercase">Gender</div>
                                        <div className="text-sm font-bold text-slate-900 capitalize">{patient.personalInfo.gender}</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-xl">
                                        <div className="text-xs font-bold text-slate-400 uppercase">Blood Group</div>
                                        <div className="text-sm font-bold text-slate-900">{patient.personalInfo.bloodGroup || 'N/A'}</div>
                                    </div>
                                </div>

                                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                                    <div className="text-xs font-bold text-emerald-700 uppercase mb-1">Address</div>
                                    <div className="text-sm font-medium text-slate-800">
                                        {patient.personalInfo.address.village}, {patient.personalInfo.address.district}, {patient.personalInfo.address.state} - {patient.personalInfo.address.pincode}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* QR Code Section */}
                        <div className="bg-slate-900 rounded-2xl p-6 flex items-center justify-between">
                            <div className="text-white">
                                <h3 className="text-xl font-black mb-2">Scan for Medical Access</h3>
                                <p className="text-sm text-slate-300 font-medium max-w-xs">
                                    Healthcare providers can scan this QR code to access medical records and verify compliance status.
                                </p>
                                <div className="mt-4 inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20">
                                    <p className="text-xs font-bold">Issued: {formatDate(patient.createdAt)}</p>
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl shadow-xl">
                                <QRCode value={patient.qrId} size={140} />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-6 pt-4 border-t-2 border-slate-100 text-center">
                            <p className="text-xs text-slate-400 font-medium">
                                This is a government-issued digital health card. Keep it safe and present it during all medical checkups.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="p-6 bg-white border-t border-slate-200 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-6 py-3 rounded-xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
                    >
                        Close
                    </button>
                    <button
                        onClick={handlePrint}
                        className="flex-1 px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white transition-all shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Print Card
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
