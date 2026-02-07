"use client";

import { useEffect, useState } from "react";
import { VisualsService, VisualSettings } from "@/services/visuals";
import { BuilderRenderer } from "@/components/Builder/BuilderRenderer";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Gamepad2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { usePageSEO } from "@/hooks/use-seo";

// UI Components
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCard } from "@/components/ui/ProductCard";

export default function Home() {
    const { addItem } = useCart();
    const [visualSettings, setVisualSettings] = useState<VisualSettings | null>(null);
    usePageSEO('home');

    useEffect(() => {
        const load = async () => {
            const settings = await VisualsService.getSettings();
            setVisualSettings(settings);
        };
        load();
    }, []);

    const content = visualSettings?.pageContent || {
        home_hero_title: "LEVEL UP YOUR GAMING",
        home_hero_subtitle: "Premium Console Rentals Delivered to Your Doorstep",
        home_cta_primary: "START BROWSING",
        home_cta_secondary: "HOW IT WORKS"
    };

    return (
        <main className="min-h-screen bg-background overflow-hidden relative">
            {/* Hero Section */}
            <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
                {/* Hero Background Image */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/images/hero-banner.png"
                        alt="Gaming Experience"
                        className="w-full h-full object-cover opacity-60 scale-105 animate-pulse-slow"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-transparent to-background" />
                    <div className="absolute inset-0 bg-black/40" />
                </div>

                <div className="relative z-10 text-center px-4 w-full max-w-[1600px] mx-auto">
                    {(visualSettings?.layouts?.home?.layers?.length || 0) > 0 ? (
                        <BuilderRenderer
                            elements={visualSettings!.layouts.home.layers}
                            globalDesign={visualSettings!.globalDesign}
                        />
                    ) : (
                        <>
                            <h1 className="text-5xl md:text-9xl font-black uppercase tracking-tighter italic leading-[0.8] mb-6 flex flex-col items-center drop-shadow-2xl">
                                <span className="block text-white">LEVEL UP</span>
                                <span className="text-[#A855F7] drop-shadow-[0_0_20px_rgba(168,85,247,0.5)] block">YOUR GAMING</span>
                            </h1>
                            <p className="text-gray-400 text-xl md:text-2xl mb-12 font-light max-w-2xl mx-auto drop-shadow-md">
                                {content.home_hero_subtitle}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 justify-center mt-8">
                                <Link href="/rental">
                                    <Button variant="default" size="lg" className="px-12 py-8 text-xl skew-x-[-10deg]">
                                        <span className="skew-x-[10deg] flex items-center gap-3">
                                            RENTALS <ArrowRight className="w-6 h-6" strokeWidth={3} />
                                        </span>
                                    </Button>
                                </Link>

                                <Link href="/buy">
                                    <Button variant="outline" size="lg" className="px-12 py-8 text-xl skew-x-[-10deg] backdrop-blur-sm hover:bg-white/10">
                                        <span className="skew-x-[10deg]">SHOPPING</span>
                                    </Button>
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </section>

            <Container className="pb-24">
                {/* Flash Sale Banner */}
                <section className="mb-24">
                    <div className="relative group overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-gradient-to-r from-primary to-[#601cc9] p-1 shadow-2xl shadow-primary/20">
                        <div className="relative bg-card rounded-[1.9rem] md:rounded-[2.9rem] p-6 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
                            {/* Decorative Background Element */}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] -translate-y-1/2 translate-x-1/2" />

                            <div className="relative z-10 space-y-6 text-center md:text-left">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/30 rounded-full">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                                    </span>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Weekend Flash Sale</span>
                                </div>
                                <h2 className="text-3xl md:text-6xl font-black text-white italic tracking-tighter uppercase leading-[0.9]">
                                    GET <span className="text-primary">20% OFF</span> ON <br />YOUR FIRST RENTAL
                                </h2>
                                <p className="text-gray-400 font-mono text-sm uppercase tracking-widest max-w-md">
                                    Use code <span className="text-white font-bold underline decoration-primary decoration-2">GAMER20</span> at checkout.
                                    Mission ends in 48 hours.
                                </p>
                            </div>

                            <div className="relative z-10 w-full md:w-auto">
                                <Link href="/rental">
                                    <Button variant="premium" size="lg" className="w-full md:w-auto px-12 py-8 text-xl rounded-2xl">
                                        CLAIM DISCOUNT
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Featured Products Section */}
                <section className="mb-24">
                    <SectionHeader title="START SHOPPING" align="center" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            {
                                id: 'ps5-preowned',
                                name: "PS5 Console (Pre-Owned)",
                                desc: "Meticulously tested pre-owned PS5. Includes 6 months warranty.",
                                price: "42,999",
                                badge: { text: "GOLD GRADE", variant: "secondary" as const },
                                label: "BUY FOR",
                                image: "/images/products/ps5.png"
                            },
                            {
                                id: 'dualsense-edge',
                                name: "DualSense Edge™ Pro Controller",
                                desc: "High-performance wireless controller for personalized play.",
                                price: "18,999",
                                badge: { text: "ELITE GEAR", variant: "default" as const },
                                label: "BUY FOR",
                                image: "/images/products/dualsense.png"
                            },
                            {
                                id: 'pulse-3d',
                                name: "Pulse 3D Wireless Headset",
                                desc: "Fine-tuned for 3D Audio on PS5 consoles. Crystal clear chatting.",
                                price: "8,599",
                                badge: { text: "AUDIOPHILE", variant: "outline" as const },
                                label: "BUY FOR",
                                image: "/images/products/ps5.png" // Placeholder
                            }
                        ].map((item) => (
                            <ProductCard
                                key={item.id}
                                id={item.id}
                                name={item.name}
                                description={item.desc}
                                price={item.price}
                                image={item.image}
                                badges={[
                                    { text: "PURCHASE", variant: "default" },
                                    item.badge
                                ]}
                                secondaryAction={{ label: item.label }}
                                action={{
                                    type: "button",
                                    onClick: () => addItem({ id: item.id, name: item.name, price: parseInt(item.price.replace(/,/g, '')), image: item.image, quantity: 1 }),
                                    icon: <ShoppingBag size={20} />
                                }}
                            />
                        ))}
                    </div>
                </section>

                {/* Rental Products Section */}
                <section className="mb-24">
                    <SectionHeader title="RENTAL PRODUCTS" align="center" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            {
                                id: 'ps5',
                                name: "Sony PlayStation 5",
                                desc: "Unleash new gaming possibilities with the ultra-high speed SSD and haptic feedback.",
                                price: "4,499",
                                badge: { text: "NEXT-GEN", variant: "secondary" as const },
                                label: "RENT FROM",
                                image: "/images/products/ps5.png"
                            },
                            {
                                id: 'xbox',
                                name: "Xbox Series X",
                                desc: "The fastest, most powerful Xbox ever.",
                                price: "3,999",
                                badge: { text: "ELITE", variant: "default" as const },
                                label: "RENT FROM",
                                image: "/images/products/xbox.png"
                            },
                            {
                                id: 'ps4',
                                name: "Sony PlayStation 4",
                                desc: "Incredible games, non-stop entertainment. The best value in gaming today.",
                                price: "2,499",
                                badge: { text: "VALUE", variant: "outline" as const },
                                label: "RENT FROM",
                                image: "/images/products/ps5.png"
                            }
                        ].map((item) => (
                            <ProductCard
                                key={item.id}
                                id={item.id}
                                name={item.name}
                                description={item.desc}
                                price={item.price}
                                image={item.image}
                                badges={[
                                    { text: "RENTAL", variant: "default" },
                                    item.badge
                                ]}
                                secondaryAction={{ label: item.label }}
                                action={{
                                    type: "link",
                                    href: `/rent/${item.id}`,
                                    icon: <ArrowRight size={20} />
                                }}
                            />
                        ))}
                    </div>
                </section>

                {/* User Reviews Section */}
                <section>
                    <SectionHeader title="WHAT GAMERS SAY" align="center" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            { name: "Arjun R.", rating: 5, comment: "Rental process was super smooth. The PS5 arrived in pristine condition. Highly recommended!", location: "Chennai" },
                            { name: "Sarah K.", rating: 5, comment: "Sold my old PS4 for a great price. Payout was instant as promised. Best place to sell gear.", location: "Bangalore" },
                            { name: "Vivek M.", rating: 5, comment: "The 144Hz monitor rental changed my weekend tournament experience. Professional service!", location: "Mumbai" }
                        ].map((review, i) => (
                            <div key={i} className="bg-card border border-white/5 p-8 rounded-[2.5rem] space-y-6 relative group overflow-hidden hover:border-primary/30 transition-colors">
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Gamepad2 size={80} />
                                </div>
                                <div className="flex text-primary gap-1">
                                    {[...Array(review.rating)].map((_, i) => <span key={i} className="text-xl">★</span>)}
                                </div>
                                <p className="text-gray-400 text-sm leading-relaxed italic">"{review.comment}"</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center font-bold text-xs text-white">
                                        {review.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-white font-bold text-sm uppercase tracking-wider">{review.name}</div>
                                        <div className="text-gray-600 text-[10px] font-bold uppercase tracking-[0.2em]">{review.location}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </Container>
        </main>
    );
}
