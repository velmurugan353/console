"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Cpu, Zap, Radio, Terminal, ImageIcon, Activity } from "lucide-react";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
    { name: "Nexus", href: "/", icon: Cpu },
    { name: "Archives", href: "/about", icon: Terminal },
    { name: "Systems", href: "/services", icon: Radio },
    { name: "Visuals", href: "/gallery", icon: ImageIcon },
    { name: "Upgrades", href: "/pricing", icon: Activity },
    { name: "Transmission", href: "/contact", icon: Zap },
];

export const Navbar = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 py-4",
                scrolled ? "bg-[#050505]/80 backdrop-blur-md py-3 border-b border-white/5" : "bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Brand */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-cyan-photon rounded-lg flex items-center justify-center rotate-45 group-hover:rotate-90 transition-transform duration-500 shadow-[0_0_15px_rgba(0,242,255,0.5)]">
                        <div className="-rotate-45 group-hover:-rotate-90 transition-transform duration-500">
                            <Terminal className="text-black" size={24} />
                        </div>
                    </div>
                    <span className="font-orbitron font-black text-xl italic tracking-tighter uppercase whitespace-nowrap">
                        NEON<span className="text-cyan-photon">PULSE</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {NAV_LINKS.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-cyan-photon transition-colors"
                        >
                            <link.icon size={14} className="group-hover:animate-pulse" />
                            <span>{link.name}</span>
                        </Link>
                    ))}
                    <Button size="sm" variant="outline" className="ml-4">
                        Access Terminal
                    </Button>
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden text-white"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Nav */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-[#050505] border-b border-white/10 overflow-hidden"
                    >
                        <div className="flex flex-col p-6 gap-6">
                            {NAV_LINKS.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest text-gray-400 hover:text-cyan-photon"
                                >
                                    <link.icon size={18} />
                                    <span>{link.name}</span>
                                </Link>
                            ))}
                            <Button className="w-full justify-center">Access Terminal</Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
