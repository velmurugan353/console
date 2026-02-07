"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Zap, Shield, ArrowRight } from "lucide-react";

export const Hero = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
            {/* Animated Background Layers */}
            <div className="absolute inset-0 z-0">
                {/* Gradient Orbs */}
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-blue-electric/20 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [90, 0, 90],
                        opacity: [0.2, 0.4, 0.2]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-violet-hyper/20 rounded-full blur-[100px]"
                />
            </div>

            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay z-0" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/50 to-[#050505] z-0" />

            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-8"
                >
                    {/* Status Badge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-cyan-photon/30 text-cyan-photon text-[10px] font-black uppercase tracking-[0.3em] backdrop-blur-md"
                    >
                        <span className="w-2 h-2 bg-cyan-photon rounded-full animate-pulse shadow-[0_0_8px_#00F2FF]" />
                        System Status: Online
                    </motion.div>

                    {/* Main Headline */}
                    <div className="space-y-2">
                        <h1 className="text-6xl md:text-9xl font-black uppercase tracking-tighter italic leading-[0.9] text-white">
                            <span className="block overflow-hidden">
                                <motion.span
                                    initial={{ y: "100%" }}
                                    animate={{ y: 0 }}
                                    transition={{ delay: 0.2, duration: 0.8, ease: [0.33, 1, 0.68, 1] }}
                                    className="block"
                                >
                                    EVOLVE THE
                                </motion.span>
                            </span>
                            <span className="block overflow-hidden text-cyan-photon neon-text-cyan">
                                <motion.span
                                    initial={{ y: "100%" }}
                                    animate={{ y: 0 }}
                                    transition={{ delay: 0.4, duration: 0.8, ease: [0.33, 1, 0.68, 1] }}
                                    className="block"
                                >
                                    NEXUS PHASE
                                </motion.span>
                            </span>
                        </h1>
                    </div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 1 }}
                        className="max-w-2xl mx-auto text-gray-400 text-sm md:text-lg leading-relaxed font-light tracking-wide"
                    >
                        Harness the raw power of cyberpunk infrastructure integrated with a cinematic anime vision.
                        Our systems are optimized for the next generation of digital pioneers.
                    </motion.p>

                    {/* CTA Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1, duration: 0.8 }}
                        className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8"
                    >
                        <Button size="lg" className="group min-w-[220px]">
                            <Zap size={20} className="group-hover:animate-bounce" />
                            <span>Activate Protocol</span>
                        </Button>
                        <Button variant="outline" size="lg" className="min-w-[220px]">
                            <Shield size={20} />
                            <span>Security Check</span>
                        </Button>
                    </motion.div>
                </motion.div>
            </div>

            {/* Decorative HUD Elements */}
            <HUDDecorations />
        </section>
    );
};

const HUDDecorations = () => (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden hidden md:block">
        {/* Top Left */}
        <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 }}
            className="absolute top-32 left-12 space-y-2"
        >
            <div className="w-32 h-[1px] bg-white/10" />
            <div className="flex items-center gap-2 text-[8px] font-mono text-gray-600 tracking-widest uppercase">
                <div className="w-1 h-1 bg-violet-hyper" /> System Analysis v4.2.0
            </div>
        </motion.div>

        {/* Bottom Right */}
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.4 }}
            className="absolute bottom-32 right-12 text-right"
        >
            <div className="flex items-center justify-end gap-2 text-[8px] font-mono text-gray-600 tracking-widest uppercase mb-2">
                Sector 7G-Delta <div className="w-1 h-1 bg-cyan-photon" />
            </div>
            <div className="w-32 h-[1px] bg-white/10 ml-auto" />
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
        >
            <span className="text-[8px] font-bold uppercase tracking-[0.5em] text-gray-500">Initialize Scroll</span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-cyan-photon to-transparent" />
        </motion.div>
    </div>
);
