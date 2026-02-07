"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Send, MapPin, Mail, Phone, Zap } from "lucide-react";

export default function ContactPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            <section className="pt-40 pb-32">
                <div className="max-w-7xl mx-auto px-6">
                    <SectionHeader
                        subtitle="Signal Transmission"
                        title="ESTABLISH LINK"
                        description="Send your signal across the digital void. We are standing by to process your transmission and synchronize our systems with your vision."
                        align="center"
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-20">
                        {/* Info Side */}
                        <div className="lg:col-span-5 space-y-8">
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="space-y-6"
                            >
                                <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">
                                    NEXUS <span className="text-violet-hyper">COORDINATES</span>
                                </h3>
                                <p className="text-gray-500 font-light leading-relaxed">
                                    Our physical presence is currently decentralized across the global grid.
                                    Use the following channels for priority synchronization.
                                </p>
                            </motion.div>

                            <div className="space-y-4">
                                {[
                                    { icon: Mail, label: "Neural Mail", value: "nexus@neon-pulse.io", color: "text-cyan-photon" },
                                    { icon: Phone, label: "Secure Line", value: "+1 (888) NEON-PULSE", color: "text-violet-hyper" },
                                    { icon: MapPin, label: "Grid Location", value: "Sector 7G-Delta, Megastructure-IV", color: "text-blue-electric" }
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.1 }}
                                        className="flex items-center gap-6 p-6 glass border-white/5 rounded-2xl group transition-all duration-500 hover:neon-border-violet"
                                    >
                                        <div className={cn("w-12 h-12 flex items-center justify-center glass rounded-xl", item.color)}>
                                            <item.icon size={20} />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600">{item.label}</div>
                                            <div className="text-sm font-bold tracking-widest text-white">{item.value}</div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Form Side */}
                        <div className="lg:col-span-7">
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <GlassPanel intensity="high" className="p-10 border-white/10 space-y-8 h-full">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Pioneer Alias</label>
                                            <input
                                                type="text"
                                                placeholder="Enter Alias..."
                                                className="w-full bg-[#050505] border border-white/10 p-4 rounded-xl text-xs font-bold uppercase tracking-widest text-white focus:border-cyan-photon outline-none transition-colors placeholder:text-gray-800"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Signal ID</label>
                                            <input
                                                type="email"
                                                placeholder="Enter Signal ID (Email)..."
                                                className="w-full bg-[#050505] border border-white/10 p-4 rounded-xl text-xs font-bold uppercase tracking-widest text-white focus:border-cyan-photon outline-none transition-colors placeholder:text-gray-800"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-2">Transmission Data</label>
                                        <textarea
                                            rows={6}
                                            placeholder="Write your transmission here..."
                                            className="w-full bg-[#050505] border border-white/10 p-4 rounded-xl text-xs font-bold uppercase tracking-widest text-white focus:border-cyan-photon outline-none transition-colors placeholder:text-gray-800 resize-none"
                                        ></textarea>
                                    </div>

                                    <div className="pt-4">
                                        <Button className="w-full py-6 group" size="lg">
                                            <Send size={18} className="group-hover:rotate-45 transition-transform duration-500" />
                                            <span>Broadcast Signal</span>
                                        </Button>
                                    </div>

                                    <div className="flex items-center gap-2 pt-4 justify-center">
                                        <div className="w-1.5 h-1.5 bg-cyan-photon rounded-full animate-pulse shadow-[0_0_8px_#00F2FF]" />
                                        <span className="text-[8px] font-mono text-gray-700 uppercase tracking-widest">Protocol 4.2 active: E2E Encrypted</span>
                                    </div>
                                </GlassPanel>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
