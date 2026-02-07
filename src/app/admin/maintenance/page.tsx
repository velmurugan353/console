"use client";

import { useState, useEffect } from "react";
import { Wrench, CheckCircle, AlertOctagon, RotateCcw, PenTool, User, Plus, X, Loader2, ArrowRight } from "lucide-react";
import { getSiteSettings, SiteSettings, updateMaintenanceTicketStatus, addMaintenanceTicket, MaintenanceTicket } from "@/services/site-settings";
import { motion, AnimatePresence } from "framer-motion";

export default function MaintenanceAdmin() {
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [isReporting, setIsReporting] = useState(false);
    const [newTicket, setNewTicket] = useState({ product: '', issue: '', reportedBy: 'Admin', priority: 'Low' as const });

    const refresh = () => setSettings(getSiteSettings());

    useEffect(() => {
        refresh();
    }, []);

    const handleStatusUpdate = (id: string, status: MaintenanceTicket['status']) => {
        updateMaintenanceTicketStatus(id, status);
        refresh();
    };

    const handleAddTicket = (e: React.FormEvent) => {
        e.preventDefault();
        addMaintenanceTicket(newTicket);
        setIsReporting(false);
        setNewTicket({ product: '', issue: '', reportedBy: 'Admin', priority: 'Low' });
        refresh();
    };

    const maintenanceItems = settings?.maintenanceTickets || [];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                        <Wrench className="text-[#F59E0B]" size={32} />
                        Maintenance Bay
                    </h1>
                    <p className="text-gray-400 text-sm mt-1 uppercase tracking-widest font-bold">Track repairs, cleaning, and quality control</p>
                </div>
                <button
                    onClick={() => setIsReporting(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-[#A855F7] text-white rounded-xl font-black uppercase text-xs tracking-widest hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all active:scale-95"
                >
                    <Plus size={16} /> Report New Issue
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Status Columns */}
                {[
                    { title: 'Pending', status: 'Pending' },
                    { title: 'In Repair', status: ['In Repair', 'Diagnostics'] },
                    { title: 'Ready for QC', status: 'Ready' }
                ].map((column, colIndex) => (
                    <div key={colIndex} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 flex flex-col h-full ring-1 ring-white/5">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                            <h3 className="font-black text-gray-500 uppercase text-[10px] tracking-[0.2em]">{column.title}</h3>
                            <span className="bg-white/5 text-[10px] font-black px-2 py-0.5 rounded-full text-gray-500 border border-white/5">
                                {maintenanceItems.filter(i =>
                                    Array.isArray(column.status)
                                        ? column.status.includes(i.status)
                                        : i.status === column.status
                                ).length}
                            </span>
                        </div>

                        <div className="space-y-4 flex-1">
                            {maintenanceItems
                                .filter(i =>
                                    Array.isArray(column.status)
                                        ? column.status.includes(i.status)
                                        : i.status === column.status
                                )
                                .map((item, i) => (
                                    <motion.div
                                        layoutId={item.id}
                                        key={item.id}
                                        className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-[#A855F7]/30 transition-all group relative overflow-hidden"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${item.priority === 'Critical' ? 'bg-red-500 text-white' :
                                                    item.priority === 'High' ? 'bg-orange-500 text-white' :
                                                        'bg-blue-500 text-white'
                                                }`}>{item.priority}</span>
                                            <span className="text-[9px] font-black text-gray-600 tracking-widest">{item.id}</span>
                                        </div>
                                        <h4 className="font-black text-white text-sm mb-1 uppercase tracking-tight">{item.product}</h4>
                                        <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-4 leading-relaxed">
                                            Issue: <span className="text-gray-400">{item.issue}</span>
                                        </p>

                                        <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-gray-500">
                                                    <User size={12} />
                                                </div>
                                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{item.reportedBy}</span>
                                            </div>

                                            <div className="flex gap-1">
                                                {item.status === 'Pending' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(item.id, 'In Repair')}
                                                        className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all shadow-lg shadow-blue-500/0 hover:shadow-blue-500/20"
                                                        title="Start Repair"
                                                    >
                                                        <RotateCcw size={14} />
                                                    </button>
                                                )}
                                                {(item.status === 'In Repair' || item.status === 'Diagnostics') && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(item.id, 'Ready')}
                                                        className="p-1.5 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500 hover:text-white transition-all shadow-lg shadow-green-500/0 hover:shadow-green-500/20"
                                                        title="Mark as Ready"
                                                    >
                                                        <CheckCircle size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                            {maintenanceItems.filter(i =>
                                Array.isArray(column.status)
                                    ? column.status.includes(i.status)
                                    : i.status === column.status
                            ).length === 0 && (
                                    <div className="h-32 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center gap-2 opacity-30">
                                        <div className="p-2 bg-white/5 rounded-full">
                                            <AlertOctagon size={20} className="text-gray-600" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">No active assets</span>
                                    </div>
                                )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Reporting Modal */}
            <AnimatePresence>
                {isReporting && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsReporting(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
                        >
                            <div className="p-8 space-y-8">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Report <span className="text-[#A855F7]">Asset Malfunction</span></h2>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Immediate technical escalation</p>
                                    </div>
                                    <button onClick={() => setIsReporting(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </div>

                                <form onSubmit={handleAddTicket} className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-4">Target Hardware</label>
                                            <input
                                                required
                                                placeholder="e.g. PS5 DualSense #12"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-[#A855F7] transition-all"
                                                value={newTicket.product}
                                                onChange={e => setNewTicket({ ...newTicket, product: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-4">Failure Description</label>
                                            <textarea
                                                required
                                                rows={3}
                                                placeholder="Describe the technical issue..."
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-[#A855F7] transition-all resize-none"
                                                value={newTicket.issue}
                                                onChange={e => setNewTicket({ ...newTicket, issue: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-4">Escalation Priority</label>
                                                <select
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-[#A855F7] appearance-none cursor-pointer"
                                                    value={newTicket.priority}
                                                    onChange={e => setNewTicket({ ...newTicket, priority: e.target.value as any })}
                                                >
                                                    <option value="Low" className="bg-black">Low Priority</option>
                                                    <option value="High" className="bg-black">High Priority</option>
                                                    <option value="Critical" className="bg-black">Critical Failure</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-4">Reporting Agent</label>
                                                <input
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none opacity-50 cursor-not-allowed"
                                                    value={newTicket.reportedBy}
                                                    readOnly
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full py-5 bg-[#A855F7] text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-lg shadow-[#A855F7]/20 hover:shadow-[#A855F7]/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
                                    >
                                        Log Maintenance Task <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
