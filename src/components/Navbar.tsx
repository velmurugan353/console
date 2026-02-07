"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AuthButton from "./AuthButton";
import { useCart } from "@/context/cart-context";
import { ShoppingBag, Menu, X, Maximize, Minimize } from "lucide-react";
import { VisualsService, VisualSettings } from "@/services/visuals";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";


export default function Navbar() {
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [visualSettings, setVisualSettings] = useState<VisualSettings | null>(null);
    const { totalItems } = useCart();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const load = async () => {
            const settings = await VisualsService.getSettings();
            setVisualSettings(settings);
        };
        load();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const links = [
        { name: "Home", href: "/" },
        { name: "Rental", href: "/rental" },
        { name: "Shop", href: "/buy" },
        { name: "Sell", href: "/sell" },
        { name: "Services", href: "/services" },
    ];

    const headerStyles = {
        modern: "bg-[#050505]/80 backdrop-blur-md border-b border-white/10",
        glass: "bg-[#050505]/40 backdrop-blur-xl border-b border-white/5",
        minimal: "bg-transparent border-none"
    };

    const navClass = visualSettings?.layout?.headerStyle
        ? headerStyles[visualSettings.layout.headerStyle as keyof typeof headerStyles]
        : headerStyles.modern;

    if (pathname?.startsWith('/admin')) return null;

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 w-full z-50 transition-all duration-500",
                navClass,
                scrolled && visualSettings?.layout?.headerStyle === 'minimal' && "bg-[#050505]/95 backdrop-blur-md"
            )}
        >
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-colors">
                            <span className="text-xl font-black text-primary">
                                {(visualSettings?.branding?.siteName || "C").charAt(0)}
                            </span>
                        </div>
                        <span className="text-xl font-bold tracking-wider hidden sm:block italic font-display">
                            <span className="text-white">{visualSettings?.branding?.siteName?.split(' ')[0] || "CONSOLE"}</span>{' '}
                            <span className="text-[#A855F7]">{visualSettings?.branding?.siteName?.split(' ')[1] || "ZONE"}</span>
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-2">
                        {links.map((link) => (
                            <Link key={link.name} href={link.href}>
                                <Button
                                    variant="ghost"
                                    className={cn(
                                        "text-sm font-black uppercase tracking-widest transition-all relative group h-9 px-4 hover:bg-white/5",
                                        pathname === link.href ? 'text-[#A855F7] hover:text-[#A855F7]' : 'text-gray-300 hover:text-white'
                                    )}
                                >
                                    {link.name}
                                    {pathname === link.href && (
                                        <motion.span
                                            layoutId="nav-underline"
                                            className="absolute bottom-1 left-0 w-full h-[2px] bg-[#A855F7] shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                                        />
                                    )}
                                </Button>
                            </Link>
                        ))}
                        <div className="w-px h-6 bg-white/10 mx-2" />

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleFullscreen}
                            className="text-gray-300 hover:text-[#A855F7] hover:bg-white/5"
                            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                        >
                            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                        </Button>

                        <div className="w-px h-6 bg-white/10 mx-2" />
                        <AuthButton />

                        {/* Cart Link */}
                        <Link href="/cart">
                            <Button variant="ghost" size="icon" className="relative text-gray-300 hover:text-[#A855F7] hover:bg-white/5">
                                <ShoppingBag size={20} className="group-hover:scale-110 transition-transform" />
                                {totalItems > 0 && (
                                    <Badge
                                        variant="default"
                                        className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 flex items-center justify-center p-0 text-[10px]"
                                    >
                                        {totalItems}
                                    </Badge>
                                )}
                            </Button>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center gap-4">
                        <Link href="/cart">
                            <Button variant="ghost" size="icon" className="relative text-gray-300">
                                <ShoppingBag size={20} />
                                {totalItems > 0 && (
                                    <Badge
                                        variant="default"
                                        className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 flex items-center justify-center p-0 text-[10px]"
                                    >
                                        {totalItems}
                                    </Badge>
                                )}
                            </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-white">
                            {isOpen ? <X /> : <Menu />}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-[#050505] border-b border-white/10 overflow-hidden"
                    >
                        <div className="px-4 pt-2 pb-4 space-y-1">
                            {links.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                >
                                    <Button
                                        variant="ghost"
                                        className={cn(
                                            "w-full justify-start text-base font-medium transition-colors",
                                            pathname === link.href ? 'text-[#A855F7] bg-primary/5' : 'text-gray-300 hover:text-white'
                                        )}
                                    >
                                        {link.name}
                                    </Button>
                                </Link>
                            ))}
                            <div className="pt-4 px-4">
                                <AuthButton />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
