"use client";

import { createClient } from "@/utils/supabase/client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Tag,
    Truck,
    ShieldCheck,
    Search,
    Trash2,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    Loader2,
    Package,
    MapPin,
    Wallet
} from "lucide-react";
import { formatCurrency } from "@/utils/format";
import { usePageSEO } from "@/hooks/use-seo";
import { getProducts } from "@/services/products";
import { Product } from "@/types";

interface SellItem {
    id: string;
    name: string;
    category: string;
    basePrice: number;
    image: string;
    quantity: number;
}

const SUPPORTED_PINCODES = [600020, 560001, 400001, 110001, 700001, 500001]; // Dummy supported metros

export default function SellPage() {
    usePageSEO('sell');

    // State
    const [items, setItems] = useState<SellItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [sellCart, setSellCart] = useState<SellItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [pincode, setPincode] = useState("");
    const [isPincodeChecked, setIsPincodeChecked] = useState(false);
    const [isServiceable, setIsServiceable] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const totalValue = sellCart.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0);

    // Load Items from Backend
    useEffect(() => {
        const load = async () => {
            try {
                const products = await getProducts('trade-in');

                // Map Product to SellItem
                const mappedItems: SellItem[] = products.map(p => ({
                    id: p.id,
                    name: p.name,
                    category: p.category,
                    basePrice: p.price,
                    image: p.images?.[0] || (p as any).image || "/images/products/ps5.png",
                    quantity: 1
                }));

                setItems(mappedItems);
            } catch (error) {
                console.error("Failed to load sell items", error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const addToCart = (item: SellItem) => {
        setSellCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const removeFromCart = (id: string) => {
        setSellCart(sellCart.filter(item => item.id !== id));
    };

    const updateQuantity = (id: string, delta: number) => {
        setSellCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const checkPincode = () => {
        const pin = parseInt(pincode);
        const serviceable = SUPPORTED_PINCODES.some(p => Math.floor(p / 1000) === Math.floor(pin / 1000));
        setIsServiceable(serviceable);
        setIsPincodeChecked(true);
    };

    const handleFinalSubmit = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            alert("Please login to proceed.");
            window.location.href = "/login";
            return;
        }

        const { data: profile } = await supabase.from('profiles').select('kyc_status').eq('id', user.id).single();

        if (profile?.kyc_status !== 'approved') {
            alert("KYC Verification Required! Please complete verification to sell items.");
            window.location.href = "/kyc";
            return;
        }

        setIsSubmitting(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsSubmitting(false);
        setIsSuccess(true);
    };

    const filteredItems = items.filter(item => {
        return item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.category.toLowerCase().includes(searchQuery.toLowerCase());
    });

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-[#050505] text-white selection:bg-[var(--accent-color)] selection:text-white pb-20 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="max-w-md w-full bg-[#0A0A0A] border border-[var(--accent-color)]/20 rounded-[3rem] p-12 text-center space-y-8 shadow-[0_0_80px_var(--accent-color)/0.1] relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--accent-color)] to-transparent opacity-50" />

                    <div className="relative">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                            className="w-24 h-24 bg-[var(--accent-color)]/10 rounded-full flex items-center justify-center mx-auto border border-[var(--accent-color)]/30 relative"
                        >
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute inset-0 bg-[var(--accent-color)]/5 rounded-full"
                            />
                            <CheckCircle2 size={48} className="text-[var(--accent-color)] relative z-10" />
                        </motion.div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Manifest <span className="text-[var(--accent-color)]">Confirmed</span></h2>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] leading-relaxed">
                            Logistics protocol initiated. Our verification agent will contact you within 24 standard hours for gear inspection.
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl hover:bg-[var(--accent-color)] hover:text-white transition-all shadow-xl active:scale-95"
                        >
                            Back to Command
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen relative bg-[#050505] text-white selection:bg-[var(--accent-color)] selection:text-white">
            <div className="min-h-screen text-white pt-24 pb-20">
                {/* Header */}
                <section className="relative h-[500px] mb-20 overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 z-0">
                        <img
                            src="/images/sell-hero.png"
                            alt="Sell Hero"
                            className="w-full h-full object-cover opacity-30 scale-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505]" />
                        <div className="absolute inset-0 bg-[var(--accent-color)]/5 mix-blend-overlay" />
                    </div>

                    <div className="relative z-10 text-center space-y-8 px-4 max-w-4xl">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-4">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_green]" />
                            Live Market Valuations
                        </div>
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-6xl md:text-8xl font-black uppercase tracking-tighter italic leading-none"
                        >
                            LIQUIDATE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-color)] to-white">LEGACY</span> GEAR
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-gray-500 font-mono text-[11px] uppercase tracking-[0.3em] max-w-2xl mx-auto leading-loose"
                        >
                            Convert your pre-owned hardware into instant capital. Professional doorstep pickup. Automated verification protocol. Direct settlement.
                        </motion.p>
                    </div>
                </section>

                <div className="px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Left Side: Item Selection */}
                    <div className="lg:col-span-8 space-y-12">
                        {/* Search & Pincode Checker */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative group">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-700 group-focus-within:text-[var(--accent-color)] transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="SEARCH GEAR REGISTRY (PS5, XBOX, VR...)"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-[#0A0A0A] border border-white/10 rounded-[1.5rem] py-5 pl-14 pr-6 text-xs font-black placeholder:text-gray-800 focus:outline-none focus:border-[var(--accent-color)]/40 transition-all uppercase tracking-[0.2em]"
                                />
                            </div>
                            <div className="flex gap-3">
                                <div className="relative flex-grow group">
                                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-700 group-focus-within:text-[var(--accent-color)] transition-colors" size={20} />
                                    <input
                                        type="text"
                                        placeholder="LOCATOR PIN"
                                        maxLength={6}
                                        value={pincode}
                                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-[1.5rem] py-5 pl-14 pr-6 text-xs font-black placeholder:text-gray-800 focus:outline-none focus:border-[var(--accent-color)]/40 transition-all uppercase tracking-[0.2em]"
                                    />
                                </div>
                                <button
                                    onClick={checkPincode}
                                    disabled={pincode.length !== 6}
                                    className="bg-white/5 border border-white/10 hover:bg-[var(--accent-color)] hover:text-white disabled:opacity-30 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
                                >
                                    Ping
                                </button>
                            </div>
                        </div>

                        {/* Serviceability Status */}
                        <AnimatePresence>
                            {isPincodeChecked && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0, y: -20 }}
                                    animate={{ height: "auto", opacity: 1, y: 0 }}
                                    exit={{ height: 0, opacity: 0, y: -20 }}
                                    className={`rounded-[1.2rem] p-5 flex items-center gap-4 border ${isServiceable ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}
                                >
                                    {isServiceable ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                                        {isServiceable ? "Sector Serviceable: Logistics available for pickup." : "Sector Restricted: Pickup not currently available."}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Results Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {loading ? (
                                <div className="col-span-full py-32 flex flex-col items-center gap-4">
                                    <Loader2 className="animate-spin text-[var(--accent-color)]" size={32} />
                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">Querying Gear Index...</span>
                                </div>
                            ) : filteredItems.length === 0 ? (
                                <div className="col-span-full py-20 text-center border border-white/5 bg-white/[0.02] rounded-[2rem]">
                                    <div className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em]">
                                        Static Zero: No matches found in registry
                                    </div>
                                </div>
                            ) : (
                                filteredItems.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layoutId={item.id}
                                        whileHover={{ y: -5 }}
                                        className={`relative group bg-[#0A0A0A] border ${sellCart.find(i => i.id === item.id) ? 'border-[var(--accent-color)] bg-[var(--accent-color)]/[0.03]' : 'border-white/5 hover:border-white/20'} rounded-[2rem] p-6 flex items-center gap-6 cursor-pointer transition-all shadow-xl`}
                                        onClick={() => addToCart(item)}
                                    >
                                        {/* Selection Indicator */}
                                        {sellCart.find(i => i.id === item.id) && (
                                            <div className="absolute top-6 right-6 text-[var(--accent-color)]">
                                                <CheckCircle2 size={24} fill="currentColor" className="text-black" />
                                            </div>
                                        )}

                                        <div className="w-24 h-24 bg-black rounded-2xl flex items-center justify-center p-4 shrink-0 border border-white/5 group-hover:border-[var(--accent-color)]/30 transition-colors">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-contain filter group-hover:brightness-110 transition-all" />
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.3em] mb-2">{item.category}</p>
                                            <h3 className="font-black text-white uppercase tracking-tight text-lg truncate pr-8 group-hover:text-[var(--accent-color)] transition-colors">{item.name}</h3>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Valuation:</span>
                                                <span className="text-[var(--accent-color)] font-black italic tracking-tighter text-lg">{formatCurrency(item.basePrice)}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Side: Sell Cart */}
                    <div className="lg:col-span-4">
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-[2.5rem] p-8 sticky top-24 space-y-8 shadow-2xl overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-color)]/[0.02] rounded-full -mr-16 -mt-16" />

                            <div className="flex justify-between items-center border-b border-white/5 pb-6 relative z-10">
                                <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3 italic">
                                    Sell <span className="text-[var(--accent-color)]">Manifest</span>
                                    <span className="text-[10px] bg-[var(--accent-color)] text-white px-3 py-1 rounded-full not-italic tracking-widest font-black">{sellCart.length.toString().padStart(2, '0')}</span>
                                </h2>
                                {sellCart.length > 0 && (
                                    <button onClick={() => setSellCart([])} className="p-2 text-gray-700 hover:text-red-500 transition-all hover:bg-white/5 rounded-xl">
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>

                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {sellCart.length > 0 ? (
                                    sellCart.map(item => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex items-center gap-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5 group hover:border-[var(--accent-color)]/20 transition-all"
                                        >
                                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-black shrink-0 border border-white/10">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-contain p-2" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[10px] font-black text-white truncate uppercase tracking-tight">{item.name}</div>
                                                <div className="text-sm font-black italic text-[var(--accent-color)] mt-1 tracking-tighter">{formatCurrency(item.basePrice * item.quantity)}</div>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-3 bg-black/60 rounded-xl px-2 py-1.5 border border-white/5">
                                                <button
                                                    onClick={() => updateQuantity(item.id, -1)}
                                                    className="w-5 h-5 flex items-center justify-center text-gray-600 hover:text-white transition-colors text-xs font-black"
                                                >
                                                    -
                                                </button>
                                                <span className="text-[10px] font-black text-[var(--accent-color)] w-5 text-center">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, 1)}
                                                    className="w-5 h-5 flex items-center justify-center text-gray-600 hover:text-white transition-colors text-xs font-black"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button onClick={() => removeFromCart(item.id)} className="text-gray-700 hover:text-red-500 transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="text-center py-20 space-y-6">
                                        <div className="w-16 h-16 bg-white/[0.03] rounded-[1.5rem] flex items-center justify-center mx-auto border border-white/5">
                                            <Package size={32} className="text-gray-800" />
                                        </div>
                                        <p className="text-gray-600 text-[10px] uppercase font-black tracking-[0.3em] leading-relaxed px-8">No assets selected for liquidation protocol.</p>
                                    </div>
                                )}
                            </div>

                            {sellCart.length > 0 && (
                                <div className="space-y-8 pt-8 border-t border-white/5 relative z-10">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-[10px] text-gray-500 font-black uppercase tracking-[0.4em] mb-2">Total Credit Payout</div>
                                            <div className="text-4xl font-black italic text-white tracking-tighter">
                                                <span className="text-[var(--accent-color)]">{formatCurrency(totalValue).split('₹')[0]}</span>
                                                ₹{formatCurrency(totalValue).split('₹')[1]}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] bg-[var(--accent-color)]/10 text-[var(--accent-color)] px-3 py-1.5 rounded-lg border border-[var(--accent-color)]/20 font-black tracking-widest uppercase shadow-lg shadow-[var(--accent-color)]/10">Instant Settlement</div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                            <ShieldCheck size={14} className="text-[var(--accent-color)]" />
                                            Verification Clause: Final value subject to test.
                                        </div>
                                        <button
                                            onClick={handleFinalSubmit}
                                            disabled={isSubmitting || !isServiceable}
                                            className="w-full py-5 bg-[var(--accent-color)] hover:brightness-110 text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl transition-all shadow-2xl shadow-[var(--accent-color)]/20 disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-3 group"
                                        >
                                            {isSubmitting ? <><Loader2 className="animate-spin" size={18} /> TRANSMITTING...</> : <>EXECUTE PICKUP <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                                        </button>
                                        {!isServiceable && isPincodeChecked && (
                                            <p className="text-[9px] text-red-500/80 text-center font-black uppercase tracking-[0.3em]">Sector Synchronization Error: Pincode Locked</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Steps Section */}
                <section className="px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto mt-40">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {[
                            { icon: <Search />, title: "Instant Quote", desc: "Encoded market-value estimation based on gear specifications." },
                            { icon: <ShieldCheck />, title: "Agent Verification", desc: "Technician-grade quality check at your designated location." },
                            { icon: <Truck />, title: "Rapid Logistics", desc: "Zero-cost extraction protocol from your doorstep." },
                            { icon: <Wallet />, title: "Direct Settlement", desc: "Immediate payout via digital transfer protocols." },
                        ].map((step, i) => (
                            <div key={i} className="group bg-[#0A0A0A] p-10 rounded-[2.5rem] border border-white/5 space-y-6 hover:border-[var(--accent-color)]/30 transition-all shadow-xl hover:shadow-[var(--accent-color)]/5">
                                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 text-white group-hover:bg-[var(--accent-color)]/10 group-hover:border-[var(--accent-color)]/30 group-hover:text-[var(--accent-color)] transition-all">
                                    {step.icon}
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-xl font-black uppercase italic tracking-tighter group-hover:text-[var(--accent-color)] transition-colors">{step.title}</h3>
                                    <p className="text-gray-500 text-[11px] font-bold uppercase tracking-widest leading-loose h-20">{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
