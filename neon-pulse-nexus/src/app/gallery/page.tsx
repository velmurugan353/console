"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { motion } from "framer-motion";
import { Eye, ExternalLink, Box, Grid, Image as ImageIcon } from "lucide-react";

const GALLERY_ITEMS = [
    { title: "Protocol Zero", category: "Core Alpha", accent: "cyan" },
    { title: "Nexus Stream", category: "Data Sync", accent: "violet" },
    { title: "Cyber Shell", category: "Interface", accent: "blue" },
    { title: "Holo Grid", category: "Environment", accent: "cyan" },
    { title: "Pulse Wave", category: "Frequency", accent: "violet" },
    { title: "Neural Link", category: "Synapse", accent: "blue" },
];

export default function GalleryPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            <section className="pt-40 pb-32">
                <div className="max-w-7xl mx-auto px-6">
                    <SectionHeader
                        subtitle="Visual Archives"
                        title="HOLOGRAPHIC GALLERY"
                        description="A multi-dimensional showcase of our digital architecture. Each frame represents a milestone in the evolution of the Neon Pulse Nexus."
                        align="center"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-20">
                        {GALLERY_ITEMS.map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="group"
                            >
                                <GlassPanel intensity="medium" className="aspect-[4/3] p-0 relative overflow-hidden group/panel">
                                    {/* Interior content / Gradient background */}
                                    <div className={cn(
                                        "absolute inset-0 transition-opacity duration-700 opacity-40 group-hover/panel:opacity-70",
                                        item.accent === "cyan" ? "bg-gradient-to-tr from-cyan-photon/30 via-transparent to-transparent" :
                                            item.accent === "violet" ? "bg-gradient-to-tr from-violet-hyper/30 via-transparent to-transparent" :
                                                "bg-gradient-to-tr from-blue-electric/30 via-transparent to-transparent"
                                    )} />

                                    {/* HUD Info appearing on hover */}
                                    <div className="absolute inset-x-8 top-8 flex justify-between items-start opacity-0 group-hover/panel:opacity-100 transition-opacity duration-500">
                                        <div className="space-y-1">
                                            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-400">Phase.Archive</span>
                                            <h4 className="text-sm font-bold uppercase tracking-widest text-white">{item.title}</h4>
                                        </div>
                                        <div className="w-8 h-8 glass rounded-full flex items-center justify-center text-cyan-photon">
                                            <Eye size={14} />
                                        </div>
                                    </div>

                                    {/* Main Graphic Placeholder */}
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <motion.div
                                            whileHover={{ scale: 1.1, rotate: 5 }}
                                            className="text-gray-700 opacity-20"
                                        >
                                            <Box size={120} />
                                        </motion.div>
                                    </div>

                                    {/* Bottom Bar */}
                                    <div className="absolute inset-x-0 bottom-0 p-8 flex justify-between items-end">
                                        <div className="flex items-center gap-3">
                                            <div className={cn("w-1 h-1 rounded-full animate-pulse",
                                                item.accent === "cyan" ? "bg-cyan-photon" : "bg-violet-hyper"
                                            )} />
                                            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{item.category}</span>
                                        </div>
                                        <ExternalLink size={14} className="text-gray-600 hover:text-white transition-colors cursor-pointer" />
                                    </div>
                                </GlassPanel>
                            </motion.div>
                        ))}
                    </div>

                    {/* Decorative button to load more */}
                    <div className="mt-20 text-center">
                        <button className="px-12 py-4 glass border border-white/5 rounded-full text-[10px] font-black uppercase tracking-[0.5em] text-gray-400 hover:text-cyan-photon hover:border-cyan-photon/30 transition-all duration-500">
                            Initialize More Nodes
                        </button>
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
