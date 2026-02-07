"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import {
    LayoutDashboard,
    Activity,
    Shield,
    Cpu,
    Zap,
    Settings,
    Power,
    Eye,
    Terminal,
    Layers,
    BarChart3
} from "lucide-react";

export default function AdminPage() {
    const [isSystemActive, setIsSystemActive] = React.useState(true);
    const [activeTab, setActiveTab] = React.useState("monitoring");

    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
            <Navbar />

            <section className="pt-32 pb-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-4xl font-black italic uppercase tracking-tighter">
                                    ADMIN <span className="text-[#BC00FF]">TERMINAL</span>
                                </h1>
                                <div className="px-2 py-0.5 rounded-full bg-[#BC00FF]/20 border border-[#BC00FF]/40 text-[#BC00FF] text-[8px] font-black uppercase tracking-widest">
                                    Restricted Access
                                </div>
                            </div>
                            <p className="text-gray-600 text-[10px] font-mono uppercase tracking-[0.3em]">
                                System ID: NX-00-882-PULSE // Location: Secured_Core
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex flex-col items-end gap-1 mr-4">
                                <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Sync Health</span>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div key={i} className={`w-1 h-3 rounded-full ${i <= 4 ? "bg-cyan-photon" : "bg-white/10"}`} />
                                    ))}
                                </div>
                            </div>
                            <Button
                                variant={isSystemActive ? "secondary" : "ghost"}
                                onClick={() => setIsSystemActive(!isSystemActive)}
                                className="h-12 w-12 p-0 rounded-2xl"
                            >
                                <Power size={20} className={isSystemActive ? "text-white" : "text-red-500"} />
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar / Controls */}
                        <div className="space-y-6">
                            <GlassPanel intensity="medium" className="p-6 border-white/5 space-y-4">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mb-6">Operations</h3>
                                {[
                                    { id: "monitoring", label: "Monitoring", icon: Activity },
                                    { id: "security", label: "Security Layer", icon: Shield },
                                    { id: "visuals", label: "Visual Engine", icon: Layers },
                                    { id: "metrics", label: "Core Metrics", icon: BarChart3 },
                                    { id: "settings", label: "System Config", icon: Settings },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all font-bold uppercase tracking-widest text-[10px] border ${activeTab === item.id
                                                ? "bg-[#BC00FF]/10 border-[#BC00FF]/40 text-white"
                                                : "bg-transparent border-transparent text-gray-500 hover:bg-white/5"
                                            }`}
                                    >
                                        <item.icon size={16} className={activeTab === item.id ? "text-[#BC00FF]" : ""} />
                                        {item.label}
                                    </button>
                                ))}
                            </GlassPanel>

                            <GlassPanel intensity="low" className="p-6 border-white/5">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mb-4">Storage Usage</h3>
                                <div className="space-y-4">
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <motion.div initial={{ width: 0 }} animate={{ width: "72%" }} className="h-full bg-cyan-photon" />
                                    </div>
                                    <div className="flex justify-between text-[10px] font-mono text-gray-600">
                                        <span>742.8 GB USED</span>
                                        <span>1 TB TOTAL</span>
                                    </div>
                                </div>
                            </GlassPanel>
                        </div>

                        {/* Main Content Area */}
                        <div className="lg:col-span-3 space-y-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                                >
                                    {/* Monitoring Example cards */}
                                    <DashboardCard title="Active Synapses" value="12,842" icon={Activity} trend="+12%" />
                                    <DashboardCard title="Network Load" value="42ms" icon={Zap} trend="-4ms" trendPos={true} />
                                    <DashboardCard title="Processors" value="98%" icon={Cpu} trend="Stable" />

                                    <div className="md:col-span-2 lg:col-span-3">
                                        <GlassPanel intensity="high" className="p-10 border-white/10 min-h-[300px] flex items-center justify-center relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />

                                            {/* HUD simulation */}
                                            <div className="relative z-10 text-center space-y-4">
                                                <Terminal size={48} className="text-[#BC00FF] mx-auto mb-6 opacity-40" />
                                                <h4 className="text-xl font-black italic uppercase tracking-tighter">
                                                    Visualizing <span className="text-cyan-photon">Matrix Phase</span>
                                                </h4>
                                                <p className="text-gray-500 text-xs font-mono uppercase tracking-widest max-w-sm">
                                                    Real-time data visualization is initializing...
                                                </p>
                                                <div className="pt-4 flex justify-center gap-2">
                                                    <div className="w-1 h-1 bg-cyan-photon rounded-full animate-ping" />
                                                    <div className="w-1 h-1 bg-cyan-photon rounded-full animate-ping delay-75" />
                                                    <div className="w-1 h-1 bg-cyan-photon rounded-full animate-ping delay-150" />
                                                </div>
                                            </div>

                                            {/* Animated corners */}
                                            <div className="absolute top-8 left-8 w-12 h-12 border-t border-l border-[#BC00FF]/40" />
                                            <div className="absolute bottom-8 right-8 w-12 h-12 border-b border-r border-[#BC00FF]/40" />
                                        </GlassPanel>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

const DashboardCard = ({ title, value, icon: Icon, trend, trendPos = false }: any) => (
    <GlassPanel intensity="medium" className="p-6 border-white/5 space-y-4 hover:border-white/20 transition-all duration-500">
        <div className="flex justify-between items-start">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-gray-400">
                <Icon size={20} />
            </div>
            <span className={`text-[8px] font-mono px-2 py-0.5 rounded border ${trend === 'Stable' ? 'text-gray-500 border-gray-500/20' :
                    trendPos ? 'text-cyan-photon border-cyan-photon/20' : 'text-cyan-photon border-cyan-photon/20'
                }`}>
                {trend}
            </span>
        </div>
        <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-600 mb-1">{title}</h4>
            <p className="text-2xl font-black italic tracking-tighter text-white">{value}</p>
        </div>
    </GlassPanel>
);

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
