import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { motion } from 'framer-motion';

interface QRScannerProps {
    onScan: (result: string) => void;
    onCancel: () => void;
}

export default function QRScanner({ onScan, onCancel }: QRScannerProps) {
    const [manualInput, setManualInput] = useState('');
    const [error, setError] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const qrCodeRegionId = "qr-reader";

    useEffect(() => {
        // Initialize scanner
        const initializeScanner = async () => {
            try {
                const html5QrCode = new Html5Qrcode(qrCodeRegionId);
                scannerRef.current = html5QrCode;

                await html5QrCode.start(
                    { facingMode: "environment" }, // Use back camera
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 }
                    },
                    (decodedText) => {
                        // Success callback when QR code is scanned
                        onScan(decodedText);
                        stopScanner();
                    },
                    () => {
                        // Error callback (called continuously, ignore)
                    }
                );
                setIsScanning(true);
            } catch (err: any) {
                console.error("Camera initialization error:", err);
                setError(err.message || "Camera access denied. Please enable camera permissions and try again.");
            }
        };

        initializeScanner();

        // Cleanup
        return () => {
            stopScanner();
        };
    }, []);

    const stopScanner = () => {
        if (scannerRef.current && isScanning) {
            scannerRef.current.stop().then(() => {
                scannerRef.current?.clear();
                setIsScanning(false);
            }).catch((err) => {
                console.error("Error stopping scanner:", err);
            });
        }
    };

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (manualInput.trim()) {
            onScan(manualInput.trim());
            setManualInput('');
        }
    };

    const handleClose = () => {
        stopScanner();
        onCancel();
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex flex-col">
            {/* Header */}
            <div className="bg-slate-900 border-b border-white/10 p-4 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-black text-white">Scan QR Code</h2>
                    <p className="text-xs text-slate-400 font-medium mt-1">Point camera at patient's health card</p>
                </div>
                <button
                    onClick={handleClose}
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 transition-all flex items-center justify-center text-white"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Camera View */}
            <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
                {error ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/20 border-2 border-red-500 rounded-2xl p-6 max-w-md text-center"
                    >
                        <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-white font-bold mb-2">{error}</p>
                        <p className="text-slate-400 text-sm">Use manual entry below</p>
                    </motion.div>
                ) : (
                    <div className="relative w-full max-w-lg">
                        {/* Scanner Container */}
                        <div id={qrCodeRegionId} className="rounded-3xl overflow-hidden border-4 border-emerald-500 shadow-2xl shadow-emerald-500/20" />

                        {/* Instruction */}
                        <div className="absolute -bottom-16 left-0 right-0 text-center">
                            <p className="text-white/90 font-medium text-sm backdrop-blur-md bg-black/30 px-6 py-3 rounded-full border border-white/10 inline-block">
                                {isScanning ? 'Scanning...' : 'Initializing camera...'}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Manual Entry Section */}
            <div className="bg-slate-900 border-t border-white/10 p-6">
                <form onSubmit={handleManualSubmit}>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                        Or Enter QR ID Manually
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={manualInput}
                            onChange={(e) => setManualInput(e.target.value)}
                            placeholder="Enter QR ID (e.g., QR12345678)"
                            className="flex-1 bg-white/10 border-2 border-white/20 focus:border-emerald-500 focus:bg-white/20 rounded-xl px-4 py-3 font-mono font-bold text-white outline-none transition-all placeholder:font-sans placeholder:font-normal placeholder:text-slate-500"
                        />
                        <button
                            type="submit"
                            disabled={!manualInput.trim()}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-8 rounded-xl font-bold shadow-lg shadow-emerald-500/30 transition-all active:scale-95"
                        >
                            Submit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
