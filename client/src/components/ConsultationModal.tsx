import { useState } from 'react';
import { motion } from 'framer-motion';
import { db } from '../config/firebase';
import type { User, ConsultationFormData, Prescription } from '../types';

interface ConsultationModalProps {
    patient: User;
    onClose: () => void;
    onSuccess: () => void;
}

import { uploadToFilebase } from '../services/filebaseService';

export default function ConsultationModal({ patient, onClose, onSuccess }: ConsultationModalProps) {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState<ConsultationFormData>({
        diagnosis: '',
        prescriptions: [],
        labTests: [],
        followUpDate: undefined,
        notes: '',
        uploadedDocs: []
    });

    const [currentRx, setCurrentRx] = useState<Prescription>({
        medicineName: '',
        dosage: '',
        frequency: '',
        duration: ''
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setUploading(true);
            try {
                const url = await uploadToFilebase(file);
                setFormData(prev => ({
                    ...prev,
                    uploadedDocs: [...(prev.uploadedDocs || []), url]
                }));
                alert('Document uploaded successfully!');
            } catch (error) {
                console.error('Upload failed:', error);
                alert('Failed to upload document.');
            } finally {
                setUploading(false);
            }
        }
    };

    const removeDocument = (index: number) => {
        setFormData(prev => ({
            ...prev,
            uploadedDocs: prev.uploadedDocs?.filter((_, i) => i !== index)
        }));
    };

    const addPrescription = () => {
        if (!currentRx.medicineName || !currentRx.dosage) return;
        setFormData(prev => ({
            ...prev,
            prescriptions: [...prev.prescriptions, currentRx]
        }));
        setCurrentRx({ medicineName: '', dosage: '', frequency: '', duration: '' });
    };

    const removePrescription = (idx: number) => {
        setFormData(prev => ({
            ...prev,
            prescriptions: prev.prescriptions.filter((_, i) => i !== idx)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await db.addConsultation({
                userId: patient.id,
                qrId: patient.qrId,
                doctorId: 'current-doctor-id', // Ideally from Auth Context
                doctorName: 'Dr. Shakeeb', // Mock
                hospitalName: 'General Hospital',
                consultationDate: new Date(),
                diagnosis: formData.diagnosis,
                prescriptions: formData.prescriptions,
                labTests: [], // Mock empty for now
                notes: formData.notes,
                // store documents in a separate field or append to notes if schema prevents new fields
                // For now assuming schema is flexible or we just don't save strictly typed unless updated
                prescriptionDocUrl: formData.uploadedDocs?.join(','), // quick hack to store in existing field if needed, or update DB schema
                status: 'completed'
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert('Failed to save consultation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2rem] shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col"
            >
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                        <h2 className="text-xl font-black text-slate-800">New Consultation</h2>
                        <p className="text-xs text-slate-500 font-bold">Patient: <span className="text-blue-600">{patient.personalInfo.fullName}</span></p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors font-bold">✕</button>
                </div>

                <div className="p-8 overflow-y-auto flex-1 space-y-6">
                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Diagnosis / Assessment</label>
                        <textarea
                            value={formData.diagnosis}
                            onChange={(e) => setFormData(prev => ({ ...prev, diagnosis: e.target.value }))}
                            className="w-full bg-slate-50 border-none rounded-xl p-4 text-slate-800 font-medium h-32 resize-none focus:ring-2 focus:ring-blue-500/20 outline-none"
                            placeholder="Enter clinical diagnosis and assessment notes..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Attached Documents (Filebase)</label>
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <label className={`
                                    flex items-center gap-2 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold cursor-pointer hover:bg-indigo-100 transition-colors
                                    ${uploading ? 'opacity-50 pointer-events-none' : ''}
                                `}>
                                    <input type="file" onChange={handleFileUpload} className="hidden" disabled={uploading} />
                                    <span>{uploading ? 'Uploading...' : '☁️ Upload Document'}</span>
                                </label>
                                <span className="text-xs text-slate-400 font-medium"> decentralized storage</span>
                            </div>

                            {/* Uploaded Files List */}
                            {formData.uploadedDocs && formData.uploadedDocs.length > 0 && (
                                <div className="space-y-2 mt-2">
                                    {formData.uploadedDocs.map((url, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-200">
                                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs font-bold truncate max-w-[200px] hover:underline">
                                                {url.split('/').pop()}
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => removeDocument(idx)}
                                                className="text-red-500 hover:text-red-700 text-xs font-bold px-2"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Prescription</label>

                        {/* New Rx Input */}
                        <div className="grid grid-cols-2 gap-3 mb-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <input
                                placeholder="Medicine Name"
                                value={currentRx.medicineName}
                                onChange={e => setCurrentRx({ ...currentRx, medicineName: e.target.value })}
                                className="col-span-2 bg-white p-3 rounded-lg text-sm font-bold outline-none border border-slate-200"
                            />
                            <input
                                placeholder="Dosage (e.g. 500mg)"
                                value={currentRx.dosage}
                                onChange={e => setCurrentRx({ ...currentRx, dosage: e.target.value })}
                                className="bg-white p-3 rounded-lg text-sm font-medium outline-none border border-slate-200"
                            />
                            <input
                                placeholder="Freq (e.g. 1-0-1)"
                                value={currentRx.frequency}
                                onChange={e => setCurrentRx({ ...currentRx, frequency: e.target.value })}
                                className="bg-white p-3 rounded-lg text-sm font-medium outline-none border border-slate-200"
                            />
                            <input
                                placeholder="Duration (e.g. 5 days)"
                                value={currentRx.duration}
                                onChange={e => setCurrentRx({ ...currentRx, duration: e.target.value })}
                                className="bg-white p-3 rounded-lg text-sm font-medium outline-none border border-slate-200"
                            />
                            <button
                                onClick={addPrescription}
                                type="button"
                                className="bg-emerald-500 text-white p-3 rounded-lg font-bold hover:bg-emerald-600 transition-colors"
                            >
                                Add +
                            </button>
                        </div>

                        {/* Rx List */}
                        {formData.prescriptions.length > 0 && (
                            <div className="space-y-2">
                                {formData.prescriptions.map((rx, idx) => (
                                    <div key={idx} className="flex items-center justify-between bg-white border border-slate-100 p-3 rounded-xl shadow-sm">
                                        <div>
                                            <p className="font-bold text-slate-800">{rx.medicineName} <span className="text-slate-400 font-medium text-xs ml-2">{rx.dosage}</span></p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{rx.frequency} • {rx.duration}</p>
                                        </div>
                                        <button onClick={() => removePrescription(idx)} className="text-red-400 hover:text-red-600 font-bold text-xs px-2">Remove</button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Follow-up Scheduling */}
                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Schedule Follow-up (Optional)</label>
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                            <input
                                type="date"
                                value={formData.followUpDate ? new Date(formData.followUpDate).toISOString().split('T')[0] : ''}
                                onChange={(e) => setFormData(prev => ({ ...prev, followUpDate: e.target.value ? new Date(e.target.value) : undefined }))}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                            <p className="text-xs text-slate-500 font-medium mt-2">Patient will be notified to visit on this date</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Private Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                            className="w-full bg-slate-50 border-none rounded-xl p-4 text-slate-800 font-medium h-20 resize-none focus:ring-2 focus:ring-blue-500/20 outline-none"
                            placeholder="Internal notes (not visible to patient)..."
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading || !formData.diagnosis}
                        className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30 transition-all"
                    >
                        {loading ? 'Saving...' : 'Complete Consultation'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
