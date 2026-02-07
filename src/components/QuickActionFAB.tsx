"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageSquare, Tag, User, X } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function QuickActionFAB() {
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }) => setUser(data.user));
    }, []);

    const actions = [
        { icon: <Tag size={20} />, label: "Sell Gear", href: "/sell", color: "bg-green-500" },
        { icon: <MessageSquare size={20} />, label: "Support", href: "#", color: "bg-blue-500" },
        { icon: <User size={20} />, label: "Profile", href: "/profile", color: "bg-purple-500" },
    ];

    return (
        <div className="fixed bottom-8 right-8 z-[90] flex flex-col items-end gap-4">
            <AnimatePresence>
                {isOpen && (
                    <div className="flex flex-col items-end gap-3 mb-2">
                        {actions.map((action, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.8, x: 20 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Link
                                    href={action.href}
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 group"
                                >
                                    <span className="bg-[#0A0A0A] border border-white/10 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-2xl">
                                        {action.label}
                                    </span>
                                    <div className={`w-12 h-12 ${action.color} rounded-2xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:scale-110 transition-transform`}>
                                        {action.icon}
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-2xl ${isOpen ? 'bg-red-500 rotate-0' : 'bg-[#A855F7] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]'
                    }`}
            >
                {isOpen ? (
                    <X size={24} className="text-white" />
                ) : (
                    <Plus size={24} className="text-white" />
                )}
            </button>
        </div>
    );
}
