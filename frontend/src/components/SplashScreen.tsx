import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SplashScreenProps {
    onEnter: () => void;
}

export function SplashScreen({ onEnter }: SplashScreenProps) {
    const [isVisible, setIsVisible] = useState(true);
    const [currentView, setCurrentView] = useState<"home" | "features" | "how-it-works">("home");

    const handleEnter = () => {
        setIsVisible(false);
        setTimeout(onEnter, 1000); // Allow exit animation to finish
    };

    const navItems = [
        { id: "home", label: "Home" },
        { id: "features", label: "Features" },
    ];

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, filter: "brightness(2) blur(10px)" }}
                    transition={{ duration: 1 }}
                    className="bg-background-light dark:bg-background-dark text-white min-h-screen flex flex-col items-center relative selection:bg-primary selection:text-black font-mono crt-overlay fixed inset-0 z-50 overflow-hidden"
                >
                    {/* Background Elements */}
                    <div className="absolute inset-0 z-0 bg-circuit-pattern opacity-20 pointer-events-none mix-blend-overlay"></div>
                    <div className="absolute inset-0 z-0 circuit-lines pointer-events-none"></div>
                    <div className="absolute inset-0 z-0 pointer-events-none stitch-pattern"></div>
                    <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,5,4,0.95)_80%)] pointer-events-none"></div>
                    <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none opacity-30">
                        <div className="w-full h-[3px] bg-primary blur-[2px] shadow-[0_0_10px_#00ff88] animate-scanline"></div>
                    </div>

                    {/* Navigation */}
                    <nav className="relative z-40 w-full max-w-5xl px-6 py-6 flex justify-center md:justify-end gap-6 md:gap-12">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setCurrentView(item.id as any)}
                                className={`text-sm md:text-base font-display font-medium uppercase tracking-widest transition-all ${currentView === item.id
                                    ? "text-primary border-b-2 border-primary text-glow"
                                    : "text-gray-500 hover:text-white"
                                    }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <main className="relative z-30 flex flex-col items-center justify-center flex-grow w-full max-w-5xl px-6 pb-12">

                        <AnimatePresence mode="wait">
                            {currentView === "home" && (
                                <motion.div
                                    key="home"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="flex flex-col items-center w-full"
                                >
                                    <header className="text-center animate-flicker flex-shrink-0">
                                        <h1 className="text-5xl md:text-7xl font-display font-black text-primary tracking-tighter text-glow-intense mb-2 uppercase transform scale-100 md:scale-110 transition-transform">
                                            EmotionSense
                                            <span className="text-white text-glow-white opacity-95 ml-3">
                                                Ai
                                            </span>
                                        </h1>
                                        <div className="flex items-center justify-center gap-4 mb-4 opacity-80">
                                            <div className="h-px w-12 bg-primary shadow-[0_0_5px_#00ff88]"></div>
                                            <div className="h-[4px] w-[4px] bg-primary rotate-45"></div>
                                            <div className="h-px w-24 bg-gradient-to-r from-transparent via-primary to-transparent opacity-80"></div>
                                            <div className="h-[4px] w-[4px] bg-primary rotate-45"></div>
                                            <div className="h-px w-12 bg-primary shadow-[0_0_5px_#00ff88]"></div>
                                        </div>
                                    </header>

                                    <div className="relative w-48 h-48 md:w-72 md:h-72 my-8 animate-float group flex-shrink-0">
                                        <div className="absolute inset-0 bg-primary rounded-full blur-[80px] opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
                                        <div className="w-full h-full relative flex items-center justify-center">
                                            {/* Custom Programmed "Neural Core" Animation */}
                                            <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(0,255,136,0.4)]" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
                                                <defs>
                                                    <linearGradient id="coreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                        <stop offset="0%" stopColor="#00ff88" stopOpacity="0.8" />
                                                        <stop offset="100%" stopColor="#00331a" stopOpacity="0.8" />
                                                    </linearGradient>
                                                    <filter id="glow">
                                                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                                                        <feMerge>
                                                            <feMergeNode in="coloredBlur" />
                                                            <feMergeNode in="SourceGraphic" />
                                                        </feMerge>
                                                    </filter>
                                                </defs>

                                                {/* Outer Rotating Data Ring */}
                                                <motion.circle
                                                    cx="150" cy="150" r="130"
                                                    fill="none"
                                                    stroke="#00ff88"
                                                    strokeWidth="1"
                                                    strokeOpacity="0.3"
                                                    strokeDasharray="10, 20"
                                                    animate={{ rotate: 360 }}
                                                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                                />

                                                {/* Inner Counter-Rotating Tech Ring */}
                                                <motion.circle
                                                    cx="150" cy="150" r="100"
                                                    fill="none"
                                                    stroke="#00ff88"
                                                    strokeWidth="2"
                                                    strokeOpacity="0.5"
                                                    strokeDasharray="50, 50"
                                                    strokeDashoffset="0"
                                                    animate={{ rotate: -360 }}
                                                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                                />

                                                {/* Pulsing Neural Nodes */}
                                                <motion.g animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }}>
                                                    {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                                                        <g key={i} transform={`rotate(${deg} 150 150)`}>
                                                            <motion.circle cx="250" cy="150" r="4" fill="#00ff88" filter="url(#glow)"
                                                                animate={{ opacity: [0.3, 1, 0.3] }}
                                                                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                                                            />
                                                            <line x1="150" y1="150" x2="250" y2="150" stroke="#00ff88" strokeWidth="1" strokeOpacity="0.2" />
                                                        </g>
                                                    ))}
                                                </motion.g>

                                                {/* Central Core */}
                                                <motion.circle
                                                    cx="150" cy="150" r="40"
                                                    fill="url(#coreGradient)"
                                                    filter="url(#glow)"
                                                    animate={{ scale: [1, 1.1, 1] }}
                                                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                                />

                                                {/* Core Biology/Tech Hybrid Details */}
                                                <path d="M130,150 Q150,120 170,150 Q150,180 130,150" fill="none" stroke="#fff" strokeWidth="1" opacity="0.5" />
                                                <motion.path
                                                    d="M150,130 L150,170 M130,150 L170,150"
                                                    stroke="#00ff88"
                                                    strokeWidth="2"
                                                    animate={{ opacity: [0.2, 0.8, 0.2] }}
                                                    transition={{ duration: 1, repeat: Infinity }}
                                                />

                                                {/* Scanning Line */}
                                                <motion.rect
                                                    x="50" y="0" width="200" height="2" fill="#00ff88" opacity="0.5"
                                                    filter="url(#glow)"
                                                    animate={{ y: [50, 250, 50], opacity: [0, 0.5, 0] }}
                                                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="relative group cursor-pointer z-40 flex-shrink-0 mt-8">
                                        <div className="absolute -inset-1 bg-gradient-to-r from-primary via-white to-primary rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-500 animate-pulse-slow"></div>
                                        <button onClick={handleEnter} className="relative px-12 py-4 bg-[#0a1510] rounded-lg leading-none flex items-center border border-primary text-primary hover:text-black hover:bg-primary transition-all duration-200 ease-out box-glow group-hover:scale-105 active:scale-95">
                                            <span className="font-display font-black text-xl tracking-[0.2em] uppercase group-hover:tracking-[0.25em] transition-all">Enter</span>
                                            <span className="ml-4 material-icons text-xl animate-spin-slow group-hover:animate-none">science</span>
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {currentView === "features" && (
                                <motion.div
                                    key="features"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 pt-10"
                                >
                                    {[
                                        { icon: "visibility", title: "The Eye", desc: "Multimodal vision powered by Llama 3. Sees and understands the physical world." },
                                        { icon: "hearing", title: "The Ear", desc: "Real-time voice interaction. Speak naturally to the Chimera." },
                                        { icon: "psychology", title: "The Brain", desc: "Autonomous reasoning and state management engine." }
                                    ].map((feature, i) => (
                                        <div key={i} className="bg-dark-panel/80 p-6 rounded-lg border border-primary/30 hover:border-primary transition-all group backdrop-blur-sm">
                                            <span className="material-icons text-4xl text-primary mb-4 group-hover:text-glow">{feature.icon}</span>
                                            <h3 className="text-2xl font-display font-bold text-white mb-2">{feature.title}</h3>
                                            <p className="text-gray-400 font-mono text-sm leading-relaxed">{feature.desc}</p>
                                        </div>
                                    ))}
                                    <div className="col-span-full text-center mt-8">
                                        <button onClick={handleEnter} className="text-primary border-b border-primary hover:text-white pb-1 font-mono uppercase tracking-widest text-sm">Proceed to Lab &gt;&gt;</button>
                                    </div>
                                </motion.div>
                            )}

                            {currentView === "how-it-works" && (
                                <motion.div
                                    key="how"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="w-full max-w-3xl space-y-8 pt-10"
                                >
                                    {[
                                        { step: "01", title: "INITIALIZE", desc: "Power up the Chimera subsystem. The neural grid comes online." },
                                        { step: "02", title: "OBSERVE", desc: "Activate the Eye module. Show objects to the camera for analysis." },
                                        { step: "03", title: "INTERACT", desc: "Enable the Ear module. Ask questions about what the AI sees." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-start gap-6 border-b border-primary/20 pb-6 last:border-0 hover:bg-white/5 p-4 rounded transition-colors">
                                            <span className="text-4xl font-black font-display text-primary/40">{item.step}</span>
                                            <div>
                                                <h3 className="text-xl font-bold text-white mb-1 font-display tracking-wide">{item.title}</h3>
                                                <p className="text-gray-400 font-mono text-sm">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="text-center mt-4">
                                        <button onClick={handleEnter} className="px-8 py-3 bg-primary/20 border border-primary text-primary hover:bg-primary hover:text-black transition-all font-bold uppercase tracking-widest text-sm rounded">Start Experiment</button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                    </main>

                    <footer className="absolute bottom-4 w-full text-center z-30 pointer-events-none">
                        <div className="flex justify-center items-center space-x-6 opacity-50 text-[10px] text-primary font-mono tracking-widest">
                            <span className="border-b border-primary/30 pb-1">ID: 88-FRANK-99</span>
                            <span className="text-primary/30">|</span>
                            <span className="border-b border-primary/30 pb-1">SYS.VER. 3.1</span>
                            <span className="text-primary/30">|</span>
                            <span className="border-b border-primary/30 pb-1 text-white shadow-[0_0_5px_#fff]">PWR: 98%</span>
                        </div>
                    </footer>
                </motion.div>
            )
            }
        </AnimatePresence >
    );
}
