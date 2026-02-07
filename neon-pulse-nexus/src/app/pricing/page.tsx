"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Zap, Shield, Cpu, Activity, Check, ArrowRight } from "lucide-react";

const TIERS = [
    {
        name: "Initiate",
        level: "LVL.01",
        price: "00.00",
        desc: "Entry phase protocol for standard digital interaction.",
        features: ["Core Access", "Standard Interface", "Global Sync", "Basic Protection"],
        accent: "blue"
    },
    {
        name: "Elite",
        level: "LVL.50",
        price: "49.00",
        desc: "Advanced overclocked access for high-demand pioneers.",
        features: ["Quantum Encryption", "Hyper Rendering", "Multi-Node Mining", "Priority Signal"],
        accent: "cyan",
        recommended: true
    },
    {
        name: "Nexus",
        level: "LVL.MAX",
        price: "99.00",
        desc: "Total absolute control over the entire digital spectrum.",
        features: ["Full Genesis Rights", "Holographic Overdrive", "Neural Porting", "Divine Security"],
        accent: "violet"
    }
];

export default function PricingPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            <section className="pt-40 pb-32">
                <div className="max-w-7xl mx-auto px-6">
                    <SectionHeader
                        subtitle="Upgrade Protocol"
                        title="TIERED EVOLUTION"
                        description="Select your operational level and begin your synergetic integration. Each tier provides unique cryptographic enhancements."
                        align="center"
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-20 items-end">
                        {TIERS.map((tier, i) => (
                            <motion.div
                                key={tier.name}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="group"
                            >
                                <div className={tier.recommended ? "relative" : ""}>
                                    {tier.recommended && (
                                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-2 glass border border-cyan-photon/50 text-cyan-photon text-[8px] font-black uppercase tracking-[0.3em] rounded-full z-20">
                                            RECOMMENDED.SYSTEM
                                        </div>
                                    )}

                                    <GlassPanel
                                        intensity={tier.recommended ? "high" : "medium"}
                                        className={cn(
                                            "p-10 transition-all duration-700 h-full",
                                            tier.recommended ? "border-cyan-photon/40 scale-105" : "border-white/5",
                                            tier.accent === "cyan" ? "group-hover:neon-border-cyan" :
                                                tier.accent === "violet" ? "group-hover:neon-border-violet" : ""
                                        )}
                                    >
                                        <div className="space-y-10">
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-mono text-gray-500 font-bold tracking-widest">{tier.level}</span>
                                                    <div className={cn("w-2 h-2 rounded-full",
                                                        tier.accent === "cyan" ? "bg-cyan-photon shadow-[0_0_8px_#00F2FF]" :
                                                            tier.accent === "violet" ? "bg-violet-hyper shadow-[0_0_8px_#BC00FF]" :
                                                                "bg-blue-electric"
                                                    )} />
                                                </div>
                                                <h3 className="text-4xl font-black italic uppercase tracking-tighter text-white">
                                                    {tier.name}
                                                </h3>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-base font-light text-gray-500">$</span>
                                                    <span className="text-5xl font-black italic tracking-tighter text-white">{tier.price}</span>
                                                    <span className="text-xs font-bold uppercase tracking-widest text-gray-600">/ Cycle</span>
                                                </div>
                                                <p className="text-gray-500 text-sm font-light leading-relaxed">
                                                    {tier.desc}
                                                </p>
                                            </div>

                                            <ul className="space-y-6">
                                                {tier.features.map((feature, idx) => (
                                                    <li key={idx} className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.1em] text-gray-400 group-hover:text-white transition-colors">
                                                        <div className={cn("w-5 h-5 rounded flex items-center justify-center shrink-0 border border-white/10", tier.recommended && "bg-cyan-photon/10 border-cyan-photon/20 text-cyan-photon")}>
                                                            <Check size={12} />
                                                        </div>
                                                        {feature}
                                                    </li>
                                                ))}
                                            </ul>

                                            <div className="pt-6">
                                                <Button
                                                    className="w-full py-6"
                                                    variant={tier.recommended ? "primary" : "outline"}
                                                >
                                                    Initialize Link <ArrowRight size={18} />
                                                </Button>
                                            </div>
                                        </div>
                                    </GlassPanel>
                                </div>
                            </motion.div>
                        ))}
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
