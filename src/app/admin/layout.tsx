"use client";
// Rebuild trigger: 2

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, Box, QrCode, FileCheck, LogOut, TrendingUp, Monitor, Gamepad2, Image, ShoppingBag, Tag, Wrench, History as HistoryIcon, Settings, Zap, FileText, Package, Menu, X, ShieldCheck } from "lucide-react";
import { usePathname } from "next/navigation";

import { TopNav } from "@/components/admin/TopNav";
import { CommandPalette } from "@/components/admin/CommandPalette";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isAppearancePage = pathname === "/admin/appearance";
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


    return (
        <div className="flex min-h-screen bg-[#050505]">
            <CommandPalette />
            {/* Mobile Sidebar Toggle */}
            {!isAppearancePage && (
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="md:hidden fixed top-4 left-4 z-50 p-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white shadow-xl"
                >
                    {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            )}

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            {!isAppearancePage && (
                <aside
                    className={`
                        w-64 border-r border-white/10 bg-[#0a0a0a] flex flex-col fixed inset-y-0 left-0 z-50
                        transform transition-transform duration-300 ease-in-out
                        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
                        md:translate-x-0
                    `}
                >
                    <div className="h-16 flex items-center px-6 border-b border-white/10 justify-between md:justify-start">
                        <span className="text-xl font-black bg-gradient-to-r from-[var(--accent-color)] to-[#06B6D4] bg-clip-text text-transparent">
                            ADMIN PANEL
                        </span>
                        {/* Close button for mobile inside sidebar */}
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="md:hidden text-gray-500 hover:text-white"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
                        {/* COMMERCE */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 px-4">Commerce</h4>
                            <div className="space-y-1">
                                {[
                                    { href: "/admin/rentals", icon: FileCheck, label: "Rental" },
                                    { href: "/admin/buy", icon: Tag, label: "Trade-In" },
                                    { href: "/admin/selling", icon: ShoppingBag, label: "POS Terminal" },
                                    { href: "/admin/orders", icon: HistoryIcon, label: "Sales Ledger" },
                                    { href: "/admin/products", icon: Package, label: "Master Inventory" },
                                    { href: "/admin/billing", icon: FileText, label: "Billing" },
                                    { href: "/admin/services", icon: Wrench, label: "Services" }
                                ].map((item) => (
                                    <Link
                                        key={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        href={item.href}
                                        style={pathname === item.href ? { backgroundColor: 'color-mix(in srgb, var(--accent-color) 20%, transparent)', color: 'var(--accent-color)', borderColor: 'color-mix(in srgb, var(--accent-color) 20%, transparent)' } : {}}
                                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${pathname === item.href ? "font-bold border" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                                    >
                                        <item.icon size={18} /> {item.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* MANAGEMENT */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 px-4">Management</h4>
                            <div className="space-y-1">
                                {[
                                    { href: "/admin/rentals/settings", icon: Gamepad2, label: "Catalog" },
                                    { href: "/admin/kyc", icon: ShieldCheck, label: "KYC Requests" },
                                    { href: "/admin/users", icon: Users, label: "Users" },
                                    { href: "/admin/maintenance", icon: Monitor, label: "Maintenance" },
                                    { href: "/admin/qr", icon: QrCode, label: "QR Scanner" },
                                    { href: "/admin/appearance", icon: Image, label: "Site Visuals" },
                                    { href: "/admin/tools", icon: Zap, label: "Site Controls" }
                                ].map((item) => (
                                    <Link
                                        key={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        href={item.href}
                                        style={pathname === item.href ? { backgroundColor: 'color-mix(in srgb, var(--accent-color) 20%, transparent)', color: 'var(--accent-color)', borderColor: 'color-mix(in srgb, var(--accent-color) 20%, transparent)' } : {}}
                                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${pathname === item.href ? "font-bold border" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                                    >
                                        <item.icon size={18} /> {item.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </nav>

                    <div className="p-4 border-t border-white/10">
                        <Link
                            href="/"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                        >
                            <LogOut size={20} />
                            Exit Admin
                        </Link>
                    </div>
                </aside>
            )}


            {/* Main Content */}
            <main className={`flex-1 ${isAppearancePage ? 'ml-0' : 'md:ml-64 ml-0'} flex flex-col h-screen overflow-hidden transition-all duration-300`}>
                {!isAppearancePage && <TopNav />}
                <div className={`flex-1 ${isAppearancePage ? 'p-0' : 'p-4 md:p-8'} overflow-y-auto`}>
                    <div className={`${isAppearancePage ? 'max-w-none' : 'max-w-7xl mx-auto'}`}>
                        {children}
                    </div>
                </div>
            </main>

        </div>
    );
}
