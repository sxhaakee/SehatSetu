import { useRef } from 'react';
import type { User } from '../types';
import { QRCodeSVG } from 'qrcode.react';

interface DigitalIDCardProps {
    user: User;
}

export default function DigitalIDCard({ user }: DigitalIDCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    return (
        <div ref={cardRef} className="bg-white w-full aspect-[1.58] rounded-xl overflow-hidden relative shadow-2xl print:shadow-none print:w-[3.5in] print:h-[2.2in] print:border print:border-slate-200">
            {/* Background Pattterns */}
            <div className="absolute inset-0 bg-[#f8fafc]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-bl-[100px] opacity-50" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-100 rounded-tr-[100px] opacity-50" />
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
            </div>

            {/* Content */}
            <div className="relative z-10 p-4 h-full flex flex-col justify-between">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">A</div>
                        <div>
                            <h1 className="font-black text-slate-900 text-sm leading-none">Arogya<span className="text-emerald-600">Track</span></h1>
                            <p className="text-[6px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">National Health Mission</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                            Verified Beneficiary
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="flex gap-4 items-center mt-2">
                    <div className="relative">
                        <img
                            src={user.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${user.personalInfo.fullName}`}
                            className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-md bg-white"
                            alt="Profile"
                        />
                        <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white">✓</div>
                    </div>

                    <div className="flex-1 space-y-1">
                        <div>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Full Name</p>
                            <h2 className="text-lg font-black text-slate-900 leading-none truncate w-40">{user.personalInfo.fullName}</h2>
                        </div>
                        <div className="flex gap-4">
                            <div>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">DOB / Gender</p>
                                <p className="text-xs font-bold text-slate-700">
                                    {new Date(user.personalInfo.dateOfBirth).getFullYear()} / {user.personalInfo.gender.charAt(0).toUpperCase()}
                                </p>
                            </div>
                            <div>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Village</p>
                                <p className="text-xs font-bold text-slate-700 truncate w-20">{user.personalInfo.address.village}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-100">
                        <QRCodeSVG value={user.qrId} size={70} level="H" />
                        <p className="text-[8px] font-mono text-center mt-1 text-slate-500 font-bold">{user.qrId}</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-200/50 pt-2 flex justify-between items-end">
                    <div>
                        <p className="text-[6px] text-slate-400 max-w-[150px] leading-tight">
                            This card is property of the State Health Dept. If found, please return to nearest clinic.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[6px] font-bold text-slate-400 uppercase tracking-wider">Emergency Contact</p>
                        <p className="text-[8px] font-bold text-slate-900 tracking-wide">108 / 102</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
