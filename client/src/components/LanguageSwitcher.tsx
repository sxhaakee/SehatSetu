import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'hi' : 'en';
        i18n.changeLanguage(newLang);
    };

    return (
        <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 bg-white/50 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-slate-200/50 hover:bg-white transition-colors"
        >
            <span className={`text-xs font-bold ${i18n.language === 'en' ? 'text-rose-500' : 'text-slate-400'}`}>EN</span>
            <div className="w-8 h-4 bg-slate-200 rounded-full relative p-0.5">
                <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 700, damping: 30 }}
                    className="w-3 h-3 bg-rose-500 rounded-full shadow-sm"
                    initial={false}
                    animate={{ x: i18n.language === 'hi' ? 16 : 0 }}
                />
            </div>
            <span className={`text-xs font-bold ${i18n.language === 'hi' ? 'text-rose-500' : 'text-slate-400'}`}>HI</span>
        </button>
    );
}
