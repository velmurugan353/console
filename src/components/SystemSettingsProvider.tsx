"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { getSiteSettings, SiteSettings } from '@/services/site-settings';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Zap, Megaphone, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface SystemSettingsContextType {
    settings: SiteSettings | null;
    refreshSettings: () => void;
}

const SystemSettingsContext = createContext<SystemSettingsContextType>({
    settings: null,
    refreshSettings: () => { },
});

export const useSystemSettings = () => useContext(SystemSettingsContext);

export default function SystemSettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [showAnnouncement, setShowAnnouncement] = useState(true);
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    const refreshSettings = () => {
        const s = getSiteSettings();
        setSettings(s);
    };

    useEffect(() => {
        refreshSettings();

        const handleStorage = (e: StorageEvent) => {
            if (e.key === 'site_settings') refreshSettings();
        };

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    // Maintenance Mode Overlay (Public Only)
    const isMaintenance = settings?.maintenanceMode && !isAdmin;

    return (
        <SystemSettingsContext.Provider value={{ settings, refreshSettings }}>
            {/* Announcement Banner */}
            <AnimatePresence>
                {settings?.announcement && showAnnouncement && !isAdmin && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-[#A855F7] text-white py-2 px-4 relative z-[100] flex items-center justify-center gap-3 overflow-hidden"
                    >
                        <Megaphone size={14} className="animate-bounce" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                            {settings.announcement}
                        </span>
                        <button
                            onClick={() => setShowAnnouncement(false)}
                            className="absolute right-4 p-1 hover:bg-black/10 rounded-full transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Maintenance Overlay */}
            <AnimatePresence>
                {isMaintenance && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] bg-[#050505] flex flex-col items-center justify-center p-6 text-center"
                    >
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />

                        <div className="relative z-10 space-y-8 max-w-lg">
                            <div className="w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-orange-500/50 animate-pulse">
                                <Wrench size={48} className="text-orange-500" />
                            </div>

                            <div className="space-y-4">
                                <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase text-white">
                                    System <span className="text-orange-500">Recalibration</span>
                                </h1>
                                <p className="text-gray-400 text-sm uppercase font-bold tracking-[0.3em] leading-relaxed">
                                    Our servers are undergoing high-level maintenance. We will be back online shortly.
                                </p>
                            </div>

                            <div className="flex flex-col items-center gap-4 pt-8">
                                <div className="h-1 w-48 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        animate={{ x: [-200, 200] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                        className="h-full w-24 bg-orange-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                                    />
                                </div>
                                <span className="text-[10px] text-gray-600 font-black tracking-widest uppercase">
                                    Status: Upgrading Protocols
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {children}
        </SystemSettingsContext.Provider>
    );
}
