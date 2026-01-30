import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-200 overflow-x-hidden">

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-emerald-500/20">S</div>
                        <span className="font-black text-xl tracking-tight">Sehat<span className="text-emerald-500">Setu</span></span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-500">
                        <a href="#features" className="hover:text-emerald-600 transition-colors">Features</a>
                        <a href="#impact" className="hover:text-emerald-600 transition-colors">Impact</a>
                        <a href="#about" className="hover:text-emerald-600 transition-colors">Mission</a>
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:-translate-y-0.5"
                    >
                        Login Portal
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section id="about" className="relative pt-24 pb-20 lg:pt-32 lg:pb-32 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative z-10">

                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-widest">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            National Digital Health Mission
                        </div>

                        <h1 className="text-6xl md:text-7xl font-black leading-[1.1] tracking-tight text-slate-900">
                            Healthcare for <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Every Indian.</span>
                        </h1>

                        <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-lg">
                            Bridging the gap between rural communities and modern healthcare through digital identity and AI-powered logistics.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <button
                                onClick={() => navigate('/login')}
                                className="px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-lg shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 group"
                            >
                                Access Portal <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </button>
                            <button className="px-8 py-4 bg-white text-slate-700 border-2 border-slate-100 rounded-full font-bold text-lg hover:bg-slate-50 transition-all">
                                Learn More
                            </button>
                        </div>

                        <div className="flex items-center gap-4 pt-8 border-t border-slate-100">
                            <div className="flex -space-x-3">
                                {[1, 2, 3, 4].map((i) => (
                                    <img key={i} src={`https://ui-avatars.com/api/?name=User+${i}&background=random`} className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
                                ))}
                            </div>
                            <p className="text-sm font-bold text-slate-400">Trusted by <span className="text-slate-900">10M+</span> citizens</p>
                        </div>
                    </motion.div>

                    {/* Hero Visual */}
                    <motion.div
                        id="impact"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-blue-500/20 blur-[100px] rounded-full" />

                        <div className="relative grid grid-cols-2 gap-4">
                            {/* Image Grid */}
                            <div className="space-y-4 pt-12">
                                <img
                                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
                                    className="w-full h-64 object-cover rounded-[2rem] shadow-2xl rotate-[-2deg] hover:rotate-0 transition-all duration-500"
                                    alt="Doctor"
                                />
                                <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100">
                                    <div className="text-4xl font-black text-emerald-600 mb-1">98%</div>
                                    <div className="text-sm font-bold text-slate-400 uppercase">Coverage Rate</div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="bg-slate-900 p-6 rounded-[2rem] shadow-2xl text-white">
                                    <div className="flex gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">🛡️</div>
                                        <div>
                                            <div className="font-bold">Verified</div>
                                            <div className="text-xs text-slate-400">GovernmentID</div>
                                        </div>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full w-[80%] bg-emerald-400 rounded-full" />
                                    </div>
                                </div>
                                <img
                                    src="https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?auto=format&fit=crop&w=600&q=80"
                                    className="w-full h-64 object-cover rounded-[2rem] shadow-2xl rotate-[2deg] hover:rotate-0 transition-all duration-500"
                                    alt="Rural"
                                />
                            </div>
                        </div>
                    </motion.div>

                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-24 bg-white relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <h2 className="text-4xl font-black text-slate-900 mb-6">Built for the <br /> Last Mile</h2>
                        <p className="text-lg text-slate-500 font-medium">A comprehensive ecosystem connecting patients, ASHA workers, doctors, and verifying agencies.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: "👩‍⚕️",
                                title: "ASHA Workers",
                                desc: "Equipped with digital tools to scan, verify, and upload patient vitals directly from the field.",
                                color: "emerald"
                            },
                            {
                                icon: "🏥",
                                title: "Remote Doctors",
                                desc: "Instant access to patient history and real-time medical data for accurate diagnosis.",
                                color: "blue"
                            },
                            {
                                icon: "📊",
                                title: "Government Ops",
                                desc: "Real-time analytics and compliance tracking to ensure benefits reach the right people.",
                                color: "purple"
                            }
                        ].map((feature, i) => (
                            <div key={i} className="bg-slate-50 hover:bg-white p-8 rounded-[2.5rem] transition-all hover:shadow-xl hover:shadow-slate-200/50 border border-slate-100 group">
                                <div className={`w-14 h-14 rounded-2xl bg-${feature.color}-100 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform`}>
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-3">{feature.title}</h3>
                                <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-slate-100 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 grayscale opacity-50">
                        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold">S</div>
                        <span className="font-bold text-slate-900">SehatSetu</span>
                    </div>
                    <p className="text-slate-400 font-bold text-sm">© 2024 National Health Mission. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
