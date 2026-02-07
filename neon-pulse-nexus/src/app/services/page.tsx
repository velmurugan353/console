"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Cpu, Zap, Shield, Radio, Activity, Terminal, Database, Code } from "lucide-react";

const PROTOCOLS = [
    {
        id: "0X-ALPHA",
        name: "Neural Rendering",
        desc: "Next-gen visual synthesizers that process cinematic textures at hyper-speeds.",
        icon: Activity,
        accent: "cyan"
    },
    {
        id: "0X-BETA",
        name: "Quantum Security",
        desc: "Encryption protocols that utilize the raw power of quantum entanglement.",
        icon: Shield,
        accent: "violet"
    },
    {
        id: "0X-GAMMA",
        name: "Data Mining",
        desc: "High-yield information extraction from the deep layers of the global nexus.",
        icon: Database,
        accent: "blue"
    },
    {
        id: "0X-DELTA",
        name: "Core Sync",
        desc: "Seamless integration between biological intent and mechanical execution.",
        icon: Cpu,
        accent: "cyan"
    }
];

export default function ServicesPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            <section className="pt-40 pb-32 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <SectionHeader
                        subtitle="Operational Protocol"
                        title="SYSTEM CAPABILITIES"
                        description="Deploying the most advanced digital technologies available. Our protocols are designed for speed, resilience, and maximum visual impact."
                        align="center"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-20">
                        {PROTOCOLS.map((protocol, i) => (
                            <motion.div
                                key={protocol.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <GlassPanel intensity="medium" className="p-10 group hover:neon-border-violet transition-all duration-500">
                                    <div className="flex flex-col md:flex-row gap-8 items-start">
                                        <div className={cn(
                                            "w-16 h-16 rounded-2xl glass flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:rotate-12",
                                            protocol.accent === "cyan" ? "text-cyan-photon" : "text-violet-hyper"
                                        )}>
                                            <protocol.icon size={32} />
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] font-mono text-gray-600 font-bold uppercase tracking-widest">{protocol.id}</span>
                                                <div className="h-[1px] w-8 bg-white/10" />
                                            </div>
                                            <h3 className="text-2xl font-black italic uppercase tracking-tighter group-hover:text-cyan-photon transition-colors">
                                                {protocol.name}
                                            </h3>
                                            <p className="text-gray-500 text-sm leading-relaxed font-light">
                                                {protocol.desc}
                                            </p>
                                            <div className="pt-4">
                                                <Button variant="ghost" size="sm" className="group/btn">
                                                    Load Module <Zap size={14} className="group-hover/btn:text-cyan-photon" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </GlassPanel>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tech Stack Horizontal Scroll / Marquee style */}
            <section className="py-20 bg-white/[0.01] border-y border-white/5 overflow-hidden">
                <div className="flex gap-20 items-center animate-energy-flow px-6 min-w-max">
                    {[Code, Terminal, Database, Cpu, Radio, Activity, Zap, Shield, Code, Terminal, Database, Cpu].map((Icon, i) => (
                        <div key={i} className="flex items-center gap-4 text-gray-600 grayscale hover:grayscale-0 transition-all duration-500 cursor-none">
                            <Icon size={40} />
                            <span className="font-orbitron font-black text-xl italic tracking-tighter uppercase">NEXUS_TECH_{i}</span>
                        </div>
                    ))}
                </div>
            </section>

            <Footer />
        </main>
    );
}

// Utility local for this file
function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
