import { useState, ChangeEvent } from 'react';
import { db, storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { User } from '../types';
import { motion } from 'framer-motion';

interface RegisterPatientModalProps {
    onClose: () => void;
    onSuccess: (newPatient: User) => void;
}

export default function RegisterPatientModal({ onClose, onSuccess }: RegisterPatientModalProps) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState('');
    const [formData, setFormData] = useState({
        fullName: '',
        dateOfBirth: '',
        gender: 'male',
        bloodGroup: '',
        phone: '',
        village: '',
        district: '',
        state: '',
        pincode: ''
    });

    const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const generateQRId = () => {
        return `PAT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    };

    const handleRegister = async () => {
        setLoading(true);
        try {
            let photoUrl = '';
            // Upload Photo (wrapped in try-catch for CORS issues)
            if (photo) {
                try {
                    const photoRef = ref(storage, `patients/${Date.now()}_${photo.name}`);
                    const snapshot = await uploadBytes(photoRef, photo);
                    photoUrl = await getDownloadURL(snapshot.ref);
                } catch (uploadError) {
                    console.warn('Photo upload failed (likely CORS issue), continuing with default avatar:', uploadError);
                    // Continue without photo - will use default avatar
                }
            }

            const qrId = generateQRId();
            const newPatientData: Omit<User, 'id'> = {
                role: 'patient',
                qrId: qrId,
                personalInfo: {
                    fullName: formData.fullName,
                    dateOfBirth: new Date(formData.dateOfBirth),
                    gender: formData.gender as 'male' | 'female' | 'other',
                    bloodGroup: formData.bloodGroup || undefined,
                    phoneNumber: formData.phone,
                    photoUrl: photoUrl || `https://ui-avatars.com/api/?name=${formData.fullName}&background=10b981&color=fff`,
                    address: {
                        village: formData.village,
                        district: formData.district,
                        state: formData.state,
                        pincode: formData.pincode
                    }
                },
                isActive: true,
                checkupCompliance: {
                    isCompliant: false,
                    totalCheckups: 0
                },
                createdAt: new Date(),
                updatedAt: new Date()
            };

            // We need a createPatient method in db or use setDoc directly for a cleaner auth-less creation if allowed
            // For now, we will assume an auth user creation is needed OR just a firestore record.
            // Since this is ASHA doing it, they create a 'user' document but likely NOT an Auth account for them yet (until they claim it).
            // Let's create just the Firestore document for now.
            const docId = await db.createPatientRecord(newPatientData);
            onSuccess({ id: docId, ...newPatientData });
            onClose();

        } catch (error) {
            console.error("Registration failed:", error);
            alert("Failed to register patient");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800">New Patient Registration</h2>
                        <p className="text-sm text-slate-500 font-bold mt-1">Step {step} of 2</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 font-bold transition-colors">✕</button>
                </div>

                <div className="p-8 overflow-y-auto flex-1">
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="flex justify-center mb-8">
                                <label className="relative cursor-pointer group">
                                    <div className="w-32 h-32 rounded-full bg-slate-100 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
                                        {photoPreview ? <img src={photoPreview} className="w-full h-full object-cover" /> : <span className="text-4xl">📸</span>}
                                    </div>
                                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold uppercase tracking-widest">
                                        Upload Photo
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                        placeholder="Enter full name"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Gender</label>
                                    <select
                                        value={formData.gender}
                                        onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all appearance-none"
                                    >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Blood Group</label>
                                    <select
                                        value={formData.bloodGroup}
                                        onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all appearance-none"
                                    >
                                        <option value="">Select Blood Group</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                        placeholder="10 digit number"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Address Line / Village</label>
                                    <input
                                        type="text"
                                        value={formData.village}
                                        onChange={e => setFormData({ ...formData, village: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                        placeholder="Village Name"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">District</label>
                                    <input
                                        type="text"
                                        value={formData.district}
                                        onChange={e => setFormData({ ...formData, district: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">State</label>
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={e => setFormData({ ...formData, state: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Pincode</label>
                                    <input
                                        type="text"
                                        value={formData.pincode}
                                        onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500 transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-between">
                    {step > 1 ? (
                        <button onClick={() => setStep(step - 1)} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-colors">Back</button>
                    ) : (
                        <div></div>
                    )}

                    {step < 2 ? (
                        <button onClick={() => setStep(step + 1)} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:scale-105 transition-all">Next Step</button>
                    ) : (
                        <button onClick={handleRegister} disabled={loading} className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:scale-105 transition-all w-full md:w-auto">
                            {loading ? 'Creating...' : 'Create Digital ID'}
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
