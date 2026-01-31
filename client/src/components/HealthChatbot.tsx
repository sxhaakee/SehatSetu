import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Loader2 } from 'lucide-react';
import { sendMessage, type ChatMessage, type HealthContext } from '../services/aiService';
import { useTranslation } from 'react-i18next';

interface HealthChatbotProps {
    isOpen: boolean;
    onClose: () => void;
    healthContext: HealthContext;
}

export default function HealthChatbot({ isOpen, onClose, healthContext }: HealthChatbotProps) {
    const { t, i18n } = useTranslation();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const synthRef = useRef<SpeechSynthesis | null>(null);

    // Initialize greeting on open if empty
    useEffect(() => {
        if (messages.length === 0) {
            setMessages([
                {
                    role: 'model',
                    content: t('chatbot.greeting', { name: healthContext.patientInfo.name }),
                    timestamp: new Date()
                }
            ]);
        }
    }, [isOpen, healthContext.patientInfo.name, t]);

    // Initialize speech synthesis
    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            synthRef.current = window.speechSynthesis;
        }
    }, []);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Clean up speech on unmount
    useEffect(() => {
        return () => {
            if (synthRef.current) {
                synthRef.current.cancel();
            }
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const aiResponse = await sendMessage(
                userMessage.content,
                healthContext,
                messages.filter(m => m.role !== 'model' || messages.indexOf(m) > 0), // Exclude initial greeting
                i18n.language // Pass current language
            );

            const aiMessage: ChatMessage = {
                role: 'model',
                content: aiResponse,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);

            // Auto-speak the response if speech is available
            if (synthRef.current && !isSpeaking) {
                speakText(aiResponse);
            }
        } catch (error: any) {
            console.error('❌ Chatbot error:', error);

            // Map error types to translated messages if possible, or use fallback
            let errorMessageContent = t('chatbot.errorGeneric');

            if (error.message?.includes('configured')) errorMessageContent = t('chatbot.errorApi');
            else if (error.message?.includes('unavailable') || error.message?.includes('quota')) errorMessageContent = t('chatbot.errorQuota');
            else if (error.message?.includes('Network')) errorMessageContent = t('chatbot.errorNetwork');
            else if (error.message) errorMessageContent = error.message;

            const errorMessage: ChatMessage = {
                role: 'model',
                content: errorMessageContent,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const startVoiceRecording = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('Voice recognition is not supported in your browser. Please use Chrome or Edge.');
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = i18n.language === 'hi' ? 'hi-IN' : 'en-IN';

        recognitionRef.current.onstart = () => {
            setIsRecording(true);
        };

        recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            setIsRecording(false);
        };

        recognitionRef.current.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
            setIsRecording(false);
        };

        recognitionRef.current.start();
    };

    const stopVoiceRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsRecording(false);
        }
    };

    const speakText = (text: string) => {
        if (!synthRef.current) return;

        // Cancel any ongoing speech
        synthRef.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'hi' ? 'hi-IN' : 'en-IN';
        utterance.rate = 0.9;
        utterance.pitch = 1;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        synthRef.current.speak(utterance);
    };

    const toggleSpeech = (text: string) => {
        if (!synthRef.current) return;

        if (isSpeaking) {
            synthRef.current.cancel();
            setIsSpeaking(false);
        } else {
            speakText(text);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-white">{t('chatbot.title')}</h2>
                                <p className="text-xs text-white/80 font-medium">{t('chatbot.subtitle')}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors"
                        >
                            <X className="w-5 h-5 text-white" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
                        {messages.map((message, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                                    <div
                                        className={`rounded-2xl px-4 py-3 ${message.role === 'user'
                                            ? 'bg-rose-500 text-white'
                                            : 'bg-white border border-slate-200 text-slate-800'
                                            }`}
                                    >
                                        <p className="text-sm font-medium whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 px-2">
                                        <p className="text-[10px] text-slate-400">
                                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                        {message.role === 'model' && synthRef.current && (
                                            <button
                                                onClick={() => toggleSpeech(message.content)}
                                                className="text-slate-400 hover:text-rose-500 transition-colors"
                                            >
                                                {isSpeaking ? (
                                                    <VolumeX className="w-3 h-3" />
                                                ) : (
                                                    <Volume2 className="w-3 h-3" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-start"
                            >
                                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                                    <p className="text-sm text-slate-600 font-medium">{t('chatbot.typing')}</p>
                                </div>
                            </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-white border-t border-slate-200">
                        <div className="flex items-center gap-2">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder={isRecording ? t('chatbot.listening') : t('chatbot.placeholder')}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 pr-12 text-sm font-medium text-slate-800 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all placeholder:text-slate-400"
                                    disabled={isLoading || isRecording}
                                />
                                {isRecording && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                    </div>
                                )}
                            </div>

                            {/* Voice Button */}
                            <button
                                onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                                disabled={isLoading}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isRecording
                                    ? 'bg-red-500 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                            </button>

                            {/* Send Button */}
                            <button
                                onClick={handleSendMessage}
                                disabled={!input.trim() || isLoading}
                                className="w-12 h-12 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl flex items-center justify-center transition-all hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 text-center">
                            AI-powered health assistant. Not a substitute for professional medical advice.
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
