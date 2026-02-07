"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { motion } from "framer-motion";
import { Terminal, Shield, Cpu, Zap } from "lucide-react";
import { cn } from "@/utils/cn";

export default function AboutPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            {/* Hero / Header */}
            <section className="pt-40 pb-20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-violet-hyper/10 blur-[120px] -z-10" />
                <div className="max-w-7xl mx-auto px-6">
                    <SectionHeader
                        subtitle="Archives // 001"
                        title="THE NEON GENESIS"
                        description="Discover the origin of the digital evolution. We are more than architects; we are the pulse behind the machine."
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mt-20 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-8"
                        >
                            <div className="space-y-4">
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter text-cyan-photon">
                                    Codename: NEXUS PHASE
                                </h3>
                                <p className="text-gray-400 leading-relaxed font-light text-lg">
                                    In a world of static noise, we built a frequency of pure energy.
                                    Neon Pulse Nexus emerged from the intersection of high-fidelity anime
                                    cinematics and the unforgiving efficiency of cyberpunk infrastructure.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 glass border-white/5 rounded-2xl space-y-2">
                                    <div className="text-3xl font-black italic text-violet-hyper leading-none">204X</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Founded</div>
                                </div>
                                <div className="p-6 glass border-white/5 rounded-2xl space-y-2">
                                    <div className="text-3xl font-black italic text-cyan-photon leading-none">MAX</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Security</div>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <GlassPanel intensity="high" className="aspect-square flex items-center justify-center border-cyan-photon/20 overflow-hidden">
                                {/* Placeholder for Cinematic Image */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-photon/10 via-transparent to-violet-hyper/10" />
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                    className="w-64 h-64 border-2 border-dashed border-cyan-photon/20 rounded-full flex items-center justify-center"
                                >
                                    <Cpu size={48} className="text-cyan-photon animate-pulse" />
                                </motion.div>

                                <div className="absolute bottom-8 left-8 right-8">
                                    <div className="flex justify-between items-end">
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Sync Signal</div>
                                            <div className="text-xs font-mono text-cyan-photon font-bold tracking-tighter uppercase">STABLE // 100%</div>
                                        </div>
                                        <Terminal size={16} className="text-gray-600" />
                                    </div>
                                </div>
                            </GlassPanel>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Vision Section */}
            <section className="py-24 bg-white/[0.02] border-y border-white/5">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {[
                            { icon: Zap, label: "Execution", color: "text-cyan-photon", desc: "Unwavering speed in every line of code we deploy." },
                            { icon: Shield, label: "Fortress", color: "text-violet-hyper", desc: "Absolute protection against digital entropy." },
                            { icon: Terminal, label: "Architect", color: "text-white", desc: "Building the structures that define the future." }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.2 }}
                                className="text-center space-y-4"
                            >
                                <div className={cn("mx-auto w-12 h-12 flex items-center justify-center", item.color)}>
                                    <item.icon size={32} />
                                </div>
                                <h4 className="text-xl font-bold uppercase tracking-widest text-white">{item.label}</h4>
                                <p className="text-sm text-gray-500 font-light leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
