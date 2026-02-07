"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Zap,
    ShoppingBag,
    Tag,
    Users,
    Package,
    Settings,
    TrendingUp,
    Command as CommandIcon,
    ArrowRight,
    Monitor,
    ShieldCheck,
    Wrench,
    FileText,
    History
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface CommandItem {
    id: string;
    title: string;
    description: string;
    icon: any;
    href: string;
    shortcut?: string;
    category: 'Common' | 'Apps' | 'System';
}

const COMMANDS: CommandItem[] = [
    { id: 'dashboard', title: 'Dashboard', description: 'System overview and metrics', icon: TrendingUp, href: '/admin', category: 'Common' },
    { id: 'power-tools', title: 'System Power Tools', description: 'Advanced bulk management and health checks', icon: ShieldCheck, href: '/admin/power-tools', category: 'System', shortcut: 'P' },
    { id: 'rentals', title: 'Rental Management', description: 'Active rentals and returns', icon: ShoppingBag, href: '/admin/rentals', category: 'Apps' },
    { id: 'pos', title: 'POS Terminal', description: 'Sales and inventory checkout', icon: Zap, href: '/admin/selling', category: 'Apps' },
    { id: 'trade-in', title: 'Trade-In Center', description: 'Sell requests and valuations', icon: Tag, href: '/admin/buy', category: 'Apps' },
    { id: 'inventory', title: 'Master Inventory', description: 'Global product catalog', icon: Package, href: '/admin/products', category: 'Apps' },
    { id: 'users', title: 'User Management', description: 'Registered users and permissions', icon: Users, href: '/admin/users', category: 'System' },
    { id: 'billing', title: 'Billing & Invoices', description: 'Financial records and settings', icon: FileText, href: '/admin/billing', category: 'System' },
    { id: 'services', title: 'Services Manager', description: 'Service offerings and pricing', icon: Wrench, href: '/admin/services', category: 'Apps' },
    { id: 'site-visuals', title: 'Site Visuals', description: 'Appearance and editor', icon: Monitor, href: '/admin/appearance', category: 'System' },
    { id: 'site-controls', title: 'Site Controls', description: 'SEO, maintenance and global settings', icon: Settings, href: '/admin/tools', category: 'System' },
];

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const router = useRouter();

    const filteredCommands = COMMANDS.filter(cmd =>
        cmd.title.toLowerCase().includes(search.toLowerCase()) ||
        cmd.description.toLowerCase().includes(search.toLowerCase()) ||
        cmd.category.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelect = useCallback((href: string) => {
        setOpen(false);
        router.push(href);
        setSearch("");
    }, [router]);

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen(open => !open);
            }

            if (open) {
                if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedIndex(i => (i + 1) % filteredCommands.length);
                }
                if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedIndex(i => (i - 1 + filteredCommands.length) % filteredCommands.length);
                }
                if (e.key === "Enter" && filteredCommands.length > 0) {
                    e.preventDefault();
                    handleSelect(filteredCommands[selectedIndex].href);
                }
                if (e.key === "Escape") {
                    setOpen(false);
                }
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, [open, filteredCommands, selectedIndex, handleSelect]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [search]);

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] p-4 bg-black/80 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Search Input */}
                        <div className="flex items-center gap-3 px-6 py-4 border-b border-white/10">
                            <Search className="text-gray-500" size={20} />
                            <input
                                autoFocus
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search commands or modules..."
                                className="flex-1 bg-transparent border-none outline-none text-white text-lg placeholder-gray-600"
                            />
                            <div className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-mono text-gray-500">
                                ESC
                            </div>
                        </div>

                        {/* List */}
                        <div className="max-h-[400px] overflow-y-auto p-2 custom-scrollbar">
                            {filteredCommands.length > 0 ? (
                                <div className="space-y-4 py-2">
                                    {['Common', 'Apps', 'System'].map(category => {
                                        const catCmds = filteredCommands.filter(c => c.category === category);
                                        if (catCmds.length === 0) return null;

                                        return (
                                            <div key={category} className="space-y-1">
                                                <h3 className="px-3 text-[10px] font-black uppercase tracking-widest text-gray-600">{category}</h3>
                                                {catCmds.map((cmd) => {
                                                    const actualIndex = filteredCommands.indexOf(cmd);
                                                    const isSelected = actualIndex === selectedIndex;

                                                    return (
                                                        <button
                                                            key={cmd.id}
                                                            onClick={() => handleSelect(cmd.href)}
                                                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group ${isSelected ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                                                                }`}
                                                        >
                                                            <div className={`p-2 rounded-lg transition-colors ${isSelected ? 'bg-white/10 text-white' : 'bg-black border border-white/10 group-hover:border-white/20'}`}>
                                                                <cmd.icon size={18} />
                                                            </div>
                                                            <div className="flex-1 text-left">
                                                                <div className="text-sm font-bold truncate">{cmd.title}</div>
                                                                <div className="text-[10px] text-gray-500 truncate">{cmd.description}</div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {cmd.shortcut && (
                                                                    <div className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-gray-500 uppercase">
                                                                        {cmd.shortcut}
                                                                    </div>
                                                                )}
                                                                {isSelected && <ArrowRight size={14} className="text-gray-400" />}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="py-12 text-center space-y-2">
                                    <Search className="mx-auto text-gray-800" size={40} />
                                    <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">No results found for "{search}"</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-4 py-3 border-t border-white/10 bg-white/5 flex justify-between items-center">
                            <div className="flex gap-4">
                                <div className="flex items-center gap-1">
                                    <div className="px-1 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-gray-500 px-1.5 leading-none">↑↓</div>
                                    <span className="text-[9px] font-bold text-gray-600 uppercase tracking-tighter">Navigate</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="px-1 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-gray-500 px-1.5 leading-none">ENTER</div>
                                    <span className="text-[9px] font-bold text-gray-600 uppercase tracking-tighter">Select</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <CommandIcon size={12} className="text-gray-600" />
                                <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">Command Palette</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
