"use client";

import Link from "next/link";
import { Gamepad2, Check, Star, Monitor, ChevronDown, ArrowRight, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { CONSOLE_IMAGES } from "@/constants/images";
import { getCatalogSettings } from "@/services/catalog-settings";
import { VisualsService, VisualSettings } from "@/services/visuals";
import { StockService, StockItem } from "@/services/stock";
import { BuilderRenderer } from "@/components/Builder/BuilderRenderer";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { usePageSEO } from "@/hooks/use-seo";
import { cn } from "@/utils/cn";
import { BUNDLES } from "@/constants/bundles";

// UI Components
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

export default function RentalPage() {
    usePageSEO('rentals');

    // Dynamic Stock Data
    const stockItems = StockService.useStock();
    const [activeStockId, setActiveStockId] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'consoles' | 'bundles'>('consoles');

    // Set default active tab when stock loads
    useEffect(() => {
        if (stockItems.length > 0 && !activeStockId) {
            setActiveStockId(stockItems[0].id);
        }
    }, [stockItems, activeStockId]);

    const activeStockItem = stockItems.find(item => item.id === activeStockId) || stockItems[0];

    // Visual Settings
    const [visualSettings, setVisualSettings] = useState<VisualSettings | null>(null);
    const [currentBgIndex, setCurrentBgIndex] = useState(0);

    const [userProfile, setUserProfile] = useState<any>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const load = async () => {
            const settings = await VisualsService.getSettings();
            setVisualSettings(settings);

            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
                setUserProfile(profile);
            }
        };
        load();
    }, []);

    const handleRent = (duration: string) => {
        if (!userProfile) {
            alert("Please login to rent.");
            router.push("/login"); // Fixed typo from 'ligin' if any
            return;
        }

        if (userProfile.kyc_status !== 'approved') {
            alert("KYC Verification Required! Please complete verification in your profile to access rentals.");
            router.push("/kyc"); // Redirect to KYC page
            return;
        }

        const planParam = duration === 'Day' ? 'DAILY' : duration === 'Week' ? 'WEEKLY' : 'MONTHLY';

        // Dynamic URL construction - pass the ID
        const url = `/rent/${activeStockId}?plan=${planParam}`;
        router.push(url);
    };

    // Helper to get active category for backgrounds (ps5, ps4, xbox)
    const getCategoryFromId = (id: string) => {
        if (!id) return 'ps5';
        const lowerId = id.toLowerCase();
        if (lowerId.includes('ps5')) return 'ps5';
        if (lowerId.includes('ps4')) return 'ps4';
        if (lowerId.includes('xbox')) return 'xbox';
        return 'ps5'; // default fallback for visuals
    };

    const activeCategory = getCategoryFromId(activeStockId);
    const activeConsoleBgs = (visualSettings?.consoleBackgrounds?.[activeCategory as 'ps5' | 'ps4' | 'xbox'] || []);
    const backgrounds = activeConsoleBgs.length > 0
        ? activeConsoleBgs
        : ["/images/rental-bg.png"];

    useEffect(() => {
        setCurrentBgIndex(0); // Reset index when tab changes
    }, [activeStockId]);

    useEffect(() => {
        if (backgrounds.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentBgIndex(prev => (prev + 1) % backgrounds.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [backgrounds]);

    // Load catalog settings safely (client-side)
    const catalog = getCatalogSettings();

    // Helper to derive pricing plans based on stock ITEM
    const getPlansForStock = (item: StockItem | undefined) => {
        if (!item) return [];

        const id = item.id.toLowerCase();
        let pricing = null;

        // Match stock ID to catalog pricing
        if (id.includes('ps5')) pricing = catalog.ps5;
        else if (id.includes('ps4')) pricing = catalog.ps4;
        else if (id.includes('xbox')) pricing = catalog.xbox;

        // Fallback or Generic structure if no match found
        if (!pricing) {
            return [
                {
                    duration: "Standard",
                    price: "View Details",
                    features: ["Flexible Duration", "Technical Support", "Accessories Included"],
                    extraController: "N/A",
                    color: "bg-gray-800",
                    recommended: true,
                    isContactParams: true
                }
            ];
        }

        return [
            {
                duration: "Day",
                price: formatCurrency(pricing.daily.price),
                features: pricing.daily.features,
                extraController: formatCurrency(id.includes('ps5') ? 299 : id.includes('ps4') ? 149 : 199),
                color: "bg-[#1a1a1a]",
                recommended: false
            },
            {
                duration: "Week",
                price: formatCurrency(pricing.weekly.price),
                features: pricing.weekly.features,
                extraController: formatCurrency(id.includes('ps5') ? 799 : id.includes('ps4') ? 399 : 799),
                color: "bg-[#A855F7]",
                recommended: true
            },
            {
                duration: "Month",
                price: formatCurrency(pricing.monthly.price),
                features: pricing.monthly.features,
                extraController: formatCurrency(id.includes('ps5') ? 1499 : id.includes('ps4') ? 999 : 1499),
                color: "bg-[#1a1a1a]",
                recommended: false
            }
        ];
    };

    const currentPlans = getPlansForStock(activeStockItem);
    const availableCount = activeStockItem ? activeStockItem.total - activeStockItem.rented : 0;
    const isOutOfStock = availableCount <= 0;

    const gamesList = [
        "GTA V", "Red Dead Redemption 2", "PUBG: Battlegrounds", "Tomb Raider Collection", "Uncharted 4",
        "Uncharted Lost Legacy", "God of War", "God of War Ragnarok", "God of War 3", "Spider-Man Miles Morales",
        "Marvel's Spider-Man 2", "Mortal Kombat 11", "Tekken 6", "It Takes Two", "A Way Out", "WWE 2K23", "WWE 2K24",
        "FIFA 23", "FIFA 24", "Assassin's Creed Collection", "Batman Arkham Knight", "Days Gone", "Devil May Cry 5",
        "The Evil Within", "Resident Evil 4", "Resident Evil Village", "The Last of Us Remastered Part 1", "Death Stranding",
        "Detroit: Become Human", "F1 22", "F1 23", "Far Cry 3,4,5,6", "Ghost of Tsushima", "Horizon Zero Dawn",
        "Infamous Second Son", "Just Cause 4", "Kena: Bridge of Spirits", "Marvel's Guardians of the Galaxy",
        "Need for Speed Payback", "Watch Dogs 1 & 2", "Watch Dogs Legion", "Call of Duty: Black Ops Cold War",
        "Ratchet & Clank: Rift Apart", "Need for Speed Unbound", "Batman Gotham Knights", "Outlast 2", "Dead Island 2",
        "The Callisto Protocol"
    ];

    return (
        <div className="min-h-screen relative">
            {/* Hero Section */}
            <section className="relative h-[500px] mb-12 overflow-hidden flex flex-col justify-center items-center text-center px-4">
                {/* Background Image with Effects */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/images/rental-hero.png"
                        alt="Rental Hero"
                        className="w-full h-full object-cover opacity-60 scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-[#050505]/20" />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/80 via-transparent to-transparent" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto space-y-8 pt-20">
                    {(visualSettings?.layouts?.rental?.layers?.length || 0) > 0 ? (
                        <BuilderRenderer
                            elements={visualSettings!.layouts.rental.layers}
                            globalDesign={visualSettings!.globalDesign}
                        />
                    ) : (
                        <>
                            <div className="space-y-4">
                                <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter italic drop-shadow-2xl">
                                    {visualSettings?.pageContent?.rental_title?.split(' ').slice(0, -1).join(' ') || "CHOOSE YOUR"} <span className="text-[#A855F7] drop-shadow-[0_0_25px_rgba(168,85,247,0.6)]">{visualSettings?.pageContent?.rental_title?.split(' ').slice(-1) || "MISSION"}</span>
                                </h1>
                                <p className="text-gray-300 font-mono text-sm md:text-base uppercase tracking-[0.2em] max-w-2xl mx-auto drop-shadow-md">
                                    {visualSettings?.pageContent?.rental_subtitle || "Select from our elite fleet of current-gen and classic consoles"}
                                </p>
                            </div>

                            {/* Tab Switcher & Console Selection */}
                            <div className="flex flex-col items-center gap-6">
                                {/* Main Tab Switcher */}
                                <div className="inline-flex bg-white/5 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
                                    <button
                                        onClick={() => setActiveTab('consoles')}
                                        className={cn(
                                            "flex items-center gap-2 px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all",
                                            activeTab === 'consoles'
                                                ? "bg-white text-black shadow-xl"
                                                : "text-gray-400 hover:text-white"
                                        )}
                                    >
                                        <Gamepad2 size={16} /> Consoles
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('bundles')}
                                        className={cn(
                                            "flex items-center gap-2 px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all",
                                            activeTab === 'bundles'
                                                ? "bg-primary text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                                                : "text-gray-400 hover:text-white"
                                        )}
                                    >
                                        <Star size={16} /> Squad Packs
                                    </button>
                                </div>

                                {activeTab === 'consoles' && (
                                    <div className="inline-flex flex-wrap justify-center gap-2 bg-black/60 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl max-w-full overflow-x-auto">
                                        {stockItems.length > 0 ? (
                                            stockItems.map((item) => (
                                                <button
                                                    key={item.id}
                                                    onClick={() => setActiveStockId(item.id)}
                                                    className={`px-6 md:px-8 py-3 md:py-4 rounded-xl font-black uppercase tracking-widest text-xs md:text-sm transition-all whitespace-nowrap ${activeStockId === item.id
                                                        ? 'bg-[#A855F7] text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                                                        }`}
                                                >
                                                    {item.name}
                                                </button>
                                            ))
                                        ) : (
                                            <div className="px-8 py-3 text-white">Loading Inventory...</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </section >

            {/* Content Container */}
            <Container className="pb-20">

                {/* Out of Stock Alert */}
                {isOutOfStock && activeStockItem && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center gap-3 text-red-400 animate-pulse">
                        <AlertCircle size={24} />
                        <span className="font-bold uppercase tracking-widest">Currently Out of Stock - Check back later</span>
                    </div>
                )}

                {/* Content Grid */}
                <div className="mb-24">
                    <AnimatePresence mode="wait">
                        {activeTab === 'consoles' ? (
                            <motion.div
                                key="consoles-grid"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="grid grid-cols-1 md:grid-cols-3 gap-8"
                            >
                                {currentPlans.map((plan: any, index: number) => (
                                    <motion.div
                                        key={plan.duration + activeStockId}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: isOutOfStock ? 0.5 : 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className={cn(
                                            "group relative bg-card border border-white/10 rounded-3xl overflow-hidden hover:border-primary/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_50px_rgba(168,85,247,0.15)] flex flex-col",
                                            plan.recommended && "ring-2 ring-primary shadow-[0_0_40px_rgba(168,85,247,0.2)]",
                                            isOutOfStock && "grayscale pointer-events-none opacity-60"
                                        )}
                                    >
                                        {/* Existing Plan Card Content */}
                                        {plan.recommended && (
                                            <div className="absolute top-0 inset-x-0 h-1.5 bg-primary shadow-[0_0_15px_rgba(168,85,247,0.8)] z-20" />
                                        )}

                                        <div className={`p-10 ${plan.color} text-white text-center relative overflow-hidden`}>
                                            <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />

                                            <h3 className="font-display text-2xl font-black uppercase tracking-widest relative z-10">{plan.duration}</h3>
                                            <div className="mt-4 relative z-10 flex items-center justify-center gap-1">
                                                <span className={cn("font-black tracking-tighter", plan.isContactParams ? "text-3xl" : "text-5xl")}>{plan.price}</span>
                                            </div>
                                            {plan.recommended && (
                                                <Badge variant="secondary" className="absolute top-4 right-4 bg-white text-black hover:bg-white shadow-lg z-10">
                                                    Best Value
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="p-8 flex-1 flex flex-col bg-gradient-to-b from-card to-background">
                                            <ul className="space-y-4 mb-10 flex-1">
                                                {plan.features.map((feature: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-3 text-gray-300 group/item">
                                                        <div className={cn("mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                                                            plan.recommended ? "bg-[#06B6D4]/10 text-[#06B6D4]" : "bg-primary/10 text-primary"
                                                        )}>
                                                            <Check size={12} strokeWidth={4} />
                                                        </div>
                                                        <span className="text-sm font-medium group-hover/item:text-white transition-colors">{feature}</span>
                                                    </li>
                                                ))}
                                                {!plan.isContactParams && (
                                                    <li className="flex items-center gap-3 text-gray-500 pt-6 border-t border-white/5">
                                                        <Gamepad2 size={18} className="shrink-0 opacity-50" />
                                                        <span className="text-xs font-bold uppercase tracking-wider">Extra Controller: <span className="text-white">{plan.extraController}</span></span>
                                                    </li>
                                                )}
                                            </ul>

                                            <div className="space-y-4 pt-4">
                                                <Button
                                                    onClick={() => handleRent(plan.duration)}
                                                    variant={plan.recommended ? "default" : "outline"}
                                                    className="w-full py-6 text-lg"
                                                    disabled={isOutOfStock}
                                                >
                                                    <span className="flex items-center justify-center gap-2 tracking-widest uppercase">
                                                        {isOutOfStock ? "Out of Stock" : (plan.isContactParams ? "Contact Us" : "RENT NOW")} <ArrowRight size={20} />
                                                    </span>
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="bundles-grid"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="grid grid-cols-1 md:grid-cols-2 gap-8"
                            >
                                {BUNDLES.map((bundle, index) => (
                                    <motion.div
                                        key={bundle.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="group relative bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden hover:border-primary/50 transition-all duration-500 h-full flex flex-col"
                                    >
                                        {/* Bundle Image / Header */}
                                        <div className="relative h-64 overflow-hidden">
                                            <img
                                                src={bundle.image}
                                                alt={bundle.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-70"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
                                            <div className="absolute top-6 left-6">
                                                <Badge
                                                    className="px-4 py-1.5 rounded-full font-black tracking-widest bg-white text-black text-[10px]"
                                                >
                                                    {bundle.tag}
                                                </Badge>
                                            </div>
                                            <div className="absolute bottom-6 left-10">
                                                <h3 className="text-3xl font-black text-white uppercase tracking-tighter leading-none italic">
                                                    {bundle.name.split(' ').slice(0, -1).join(' ')} <br />
                                                    <span className="text-primary">{bundle.name.split(' ').slice(-1)}</span>
                                                </h3>
                                            </div>
                                        </div>

                                        {/* Bundle Content */}
                                        <div className="p-10 flex-1 flex flex-col pt-4">
                                            <p className="text-gray-400 text-sm font-medium mb-8 leading-relaxed">
                                                {bundle.description}
                                            </p>

                                            <div className="grid grid-cols-2 gap-4 mb-10">
                                                {bundle.items.map((item, i) => (
                                                    <div key={i} className="flex items-center gap-2 text-gray-300">
                                                        <Check size={14} className="text-primary shrink-0" />
                                                        <span className="text-[10px] font-bold uppercase tracking-wider">{item}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-auto flex items-center justify-between pt-8 border-t border-white/5">
                                                <div>
                                                    <span className="text-gray-500 text-[10px] block font-black uppercase tracking-widest mb-1">Starting At</span>
                                                    <span className="text-3xl font-black text-white tracking-tighter">
                                                        {formatCurrency(bundle.price)}<span className="text-sm font-medium text-gray-500">/day</span>
                                                    </span>
                                                </div>
                                                <Button
                                                    onClick={() => router.push(`/rent/bundle?id=${bundle.id}`)}
                                                    className="px-8 py-6 rounded-2xl group/btn overflow-hidden relative"
                                                >
                                                    <span className="relative z-10 flex items-center gap-2 font-black uppercase tracking-widest text-xs">
                                                        RENT BUNDLE <ArrowRight size={16} />
                                                    </span>
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Glow Effect */}
                                        <div
                                            className="absolute -bottom-20 -right-20 w-64 h-64 blur-[100px] opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity duration-500"
                                            style={{ backgroundColor: bundle.themeColor }}
                                        />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Games List */}
                <div className="max-w-5xl mx-auto">
                    <SectionHeader
                        title="INCLUDED GAMES LIBRARY"
                        subtitle="All rentals come with access to our massive library of top-tier titles."
                        align="center"
                    />

                    <div className="bg-card border border-primary/30 rounded-3xl p-8 relative overflow-hidden">
                        <div className="absolute inset-0 bg-primary/5 rounded-3xl" />
                        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8">
                            {gamesList.map((game, i) => (
                                <div key={i} className="flex items-center gap-3 text-gray-300 hover:text-white transition-colors">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span className="text-sm font-medium">{game}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 text-center">
                            <span className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs text-gray-400 uppercase tracking-widest">And many more...</span>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
}

function GameController({ size, className }: { size?: number, className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size || 24}
            height={size || 24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <line x1="6" x2="10" y1="12" y2="12" />
            <line x1="8" x2="8" y1="10" y2="14" />
            <line x1="15" x2="15.01" y1="13" y2="13" />
            <line x1="18" x2="18.01" y1="11" y2="11" />
            <rect x="2" y="6" width="20" height="12" rx="2" />
        </svg>
    );
}
