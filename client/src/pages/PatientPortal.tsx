import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import QRCode from 'react-qr-code';
import { db } from '../config/firebase';
import type { Checkup, Consultation } from '../types';
import { formatDate, calculateAge, getDaysAgo } from '../lib/utils';
import { motion } from 'framer-motion';
import EditProfileModal from '../components/EditProfileModal';
import HealthChatbot from '../components/HealthChatbot';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PatientPortal() {
    const { t } = useTranslation();
    const { currentUser, logout } = useAuth();
    const [checkups, setCheckups] = useState<Checkup[]>([]);
    const [consultations, setConsultations] = useState<Consultation[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [showChatbot, setShowChatbot] = useState(false);

    useEffect(() => {
        const loadHistory = async () => {
            if (!currentUser) return;
            try {
                const [patientCheckups, patientConsultations] = await Promise.all([
                    db.getCheckupsByUserId(currentUser.id),
                    db.getConsultationsByUserId(currentUser.id),
                ]);
                setCheckups(patientCheckups);
                setConsultations(patientConsultations);
            } catch (error) {
                console.error('Error loading history:', error);
            } finally {
                setLoading(false);
            }
        };

        if (currentUser) {
            loadHistory();
        }
    }, [currentUser]);

    if (!currentUser) return null;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60 transition-all">
                <div className="max-w-xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-tr from-rose-500 to-pink-500 p-2.5 rounded-2xl shadow-lg shadow-pink-500/20 text-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">{t('common.appName')}</h1>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">{t('common.patientPortal')}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <button
                            onClick={logout}
                            className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-500 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                        >
                            {t('common.signOut')}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-xl mx-auto p-4 md:p-6 space-y-8">
                {/* Hero Banner */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full h-48 bg-rose-500 rounded-[2.5rem] relative overflow-hidden shadow-2xl shadow-rose-900/20"
                >
                    <img src="/images/banner-patient.png" alt="Happy Family" className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-overlay" />
                    <div className="absolute inset-0 bg-gradient-to-r from-rose-900/80 via-rose-800/60 to-transparent" />

                    <div className="relative z-10 p-8 h-full flex flex-col justify-center">
                        <h2 className="text-3xl font-black text-white mb-2 leading-tight">{t('common.welcomeBack')}<br />{currentUser.personalInfo.fullName.split(' ')[0]}</h2>
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 w-fit">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse box-shadow-green" />
                            <span className="text-white text-xs font-bold">{t('common.activeInsurance')}</span>
                        </div>
                    </div>
                </motion.div>

                {/* Digital QR Card */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100"
                >
                    <div className="bg-slate-900 p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/20 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight">{t('common.digitalId')}</h2>
                                <p className="text-slate-400 text-sm font-medium">{t('common.healthCard')}</p>
                            </div>
                            <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" className="h-10 opacity-50 invert" alt="Emblem" />
                        </div>
                    </div>

                    <div className="p-8">
                        <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                            <div className="relative">
                                <img
                                    src={currentUser.personalInfo.photoUrl || `https://ui-avatars.com/api/?name=${currentUser.personalInfo.fullName}&background=random`}
                                    alt={currentUser.personalInfo.fullName}
                                    className="w-28 h-28 rounded-[2rem] object-cover shadow-2xl border-4 border-white ring-2 ring-slate-100"
                                />
                                <div className="absolute -bottom-3 -right-3 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border-2 border-white">{t('common.verified')}</div>
                            </div>

                            <div className="text-center md:text-left flex-1 space-y-4 w-full">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-800 leading-tight">
                                        {currentUser.personalInfo.fullName}
                                    </h3>
                                    <p className="text-slate-500 font-medium text-sm mt-1">{currentUser.qrId}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-50 p-3 rounded-2xl">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase">{t('common.age')}</div>
                                        <div className="text-sm font-bold text-slate-800">{calculateAge(currentUser.personalInfo.dateOfBirth)} Yrs</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-2xl">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase">{t('common.blood')}</div>
                                        <div className="text-sm font-bold text-slate-800">{currentUser.personalInfo.bloodGroup || 'O+'}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-[2rem] p-6 flex flex-col items-center justify-center border border-slate-100">
                            <div className="bg-white p-4 rounded-2xl shadow-sm mb-4">
                                <QRCode value={currentUser.qrId} size={160} />
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-4">{t('common.scanAccess')}</p>
                            <button
                                onClick={() => setShowEditProfile(true)}
                                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-rose-500/30 transition-all flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                {t('common.editProfile')}
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Compliance Badge */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className={`rounded-[2rem] p-8 shadow-xl relative overflow-hidden ${currentUser.checkupCompliance.isCompliant
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                        : 'bg-gradient-to-br from-amber-500 to-orange-600'
                        } text-white`}
                >
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-3xl font-black">
                                {currentUser.checkupCompliance.isCompliant ? t('common.compliant') : t('common.attention')}
                            </h3>
                            <span className="text-4xl">{currentUser.checkupCompliance.isCompliant ? '🛡️' : '⚠️'}</span>
                        </div>
                        <p className="text-white/90 text-sm font-medium leading-relaxed max-w-xs mb-6">
                            {currentUser.checkupCompliance.isCompliant
                                ? t('common.compliantMsg')
                                : t('common.attentionMsg')
                            }
                        </p>
                        {currentUser.checkupCompliance.lastCheckupDate && (
                            <div className="inline-block bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold border border-white/20">
                                {t('common.lastCheckup', { days: getDaysAgo(currentUser.checkupCompliance.lastCheckupDate) })}
                            </div>
                        )}
                    </div>
                    {/* Background Pattern */}
                    <div className="absolute right-0 bottom-0 opacity-10">
                        <svg width="200" height="200" viewBox="0 0 200 200"><path fill="currentColor" d="M45,-76.3C58.3,-69.3,69.2,-58.3,77.3,-45.5C85.4,-32.7,90.7,-18.1,89.5,-3.9C88.3,10.3,80.6,24.1,70.9,35.6C61.2,47.1,49.5,56.3,37.1,64.3C24.7,72.3,11.6,79.1,-1.2,81.2C-14,83.3,-30.3,80.7,-43.3,73.4C-56.3,66.1,-66,54.1,-73.4,40.9C-80.8,27.7,-85.9,13.3,-84.8,-0.6C-83.7,-14.5,-76.4,-27.9,-66.8,-39.3C-57.2,-50.7,-45.3,-60.1,-32.7,-67.6C-20.1,-75.1,-6.8,-80.7,5.6,-89.6L16.2,-87.9"></path></svg>
                    </div>
                </motion.div>

                {/* Health Timeline */}
                <div className="space-y-6">
                    <h3 className="font-black text-xl text-slate-800 ml-2">{t('common.recentTimeline')}</h3>

                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full" /></div>
                    ) : checkups.length === 0 && consultations.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 border-dashed">
                            <p className="text-slate-400 font-bold">{t('common.noHistory')}</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {checkups.map(checkup => (
                                <div key={checkup.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex gap-4 hover:shadow-md transition-shadow">
                                    <div className="flex flex-col items-center gap-1 min-w-[3.5rem]">
                                        <span className="text-xs font-bold text-slate-400 uppercase">{formatDate(checkup.checkupDate).split(',')[0]}</span>
                                        <div className="w-full h-full w-0.5 bg-slate-100 my-1 rounded-full relative">
                                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-emerald-400 rounded-full ring-4 ring-white" />
                                        </div>
                                    </div>
                                    <div className="flex-1 pb-2">
                                        <h4 className="font-black text-slate-800 text-lg">{t('common.routineCheckup')}</h4>
                                        <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2">{t('common.vitalsRecorded')}</p>
                                        <div className="grid grid-cols-3 gap-2 mt-3">
                                            <div className="bg-slate-50 p-2 rounded-xl text-center">
                                                <div className="text-[10px] text-slate-400 font-bold">{t('common.bp')}</div>
                                                <div className="text-sm font-bold text-slate-700">{checkup.vitalSigns.bloodPressure}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-xl text-center">
                                                <div className="text-[10px] text-slate-400 font-bold">{t('common.weight')}</div>
                                                <div className="text-sm font-bold text-slate-700">{checkup.vitalSigns.weight}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-xl text-center">
                                                <div className="text-[10px] text-slate-400 font-bold">{t('common.bmi')}</div>
                                                <div className="text-sm font-bold text-slate-700">{checkup.vitalSigns.bmi}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {consultations.map(consultation => (
                                <div key={consultation.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex gap-4 hover:shadow-md transition-shadow">
                                    <div className="flex flex-col items-center gap-1 min-w-[3.5rem]">
                                        <span className="text-xs font-bold text-slate-400 uppercase">{formatDate(consultation.consultationDate).split(',')[0]}</span>
                                        <div className="w-full h-full w-0.5 bg-slate-100 my-1 rounded-full relative">
                                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-400 rounded-full ring-4 ring-white" />
                                        </div>
                                    </div>
                                    <div className="flex-1 pb-2">
                                        <h4 className="font-black text-slate-800 text-lg">{t('common.doctorVisit')}</h4>
                                        <p className="text-xs text-blue-500 font-bold uppercase tracking-wider mb-2">{t('common.diagnosisReport')}</p>
                                        <div className="bg-blue-50 p-4 rounded-2xl mt-2">
                                            <p className="text-sm text-slate-700 font-medium leading-relaxed">"{consultation.diagnosis}"</p>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-400">
                                            <span>👨‍⚕️ Dr. {consultation.doctorName}</span>
                                        </div>

                                        {consultation.prescriptionDocUrl && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {consultation.prescriptionDocUrl.split(',').map((url, i) => (
                                                    <a
                                                        key={i}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-[10px] font-bold border border-indigo-100 transition-colors"
                                                    >
                                                        <span>📄 {t('common.medicalRecord')} {i + 1}</span>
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
            </main>

            {/* Edit Profile Modal */}
            {showEditProfile && (
                <EditProfileModal
                    patient={currentUser}
                    onClose={() => setShowEditProfile(false)}
                    onSuccess={() => {
                        // Reload user data or show success message
                        setShowEditProfile(false);
                        window.location.reload(); // Simple reload to fetch updated data
                    }}
                />
            )}

            {/* AI Health Chatbot */}
            {showChatbot && (
                <HealthChatbot
                    isOpen={showChatbot}
                    onClose={() => setShowChatbot(false)}
                    healthContext={{
                        checkups: checkups,
                        patientInfo: {
                            name: currentUser.personalInfo.fullName,
                            age: calculateAge(currentUser.personalInfo.dateOfBirth),
                            gender: currentUser.personalInfo.gender,
                            bloodGroup: currentUser.personalInfo.bloodGroup
                        }
                    }}
                />
            )}

            {/* Floating Chatbot Button */}
            <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowChatbot(true)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full shadow-2xl shadow-rose-500/40 flex items-center justify-center text-white z-50 hover:shadow-3xl transition-all"
            >
                <MessageCircle className="w-7 h-7" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
            </motion.button>
        </div>
    );
}
