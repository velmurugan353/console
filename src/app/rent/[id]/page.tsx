"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, AlertCircle, Info, Gamepad2, Monitor, Tv, Wifi } from "lucide-react";
import BookingForm from "@/components/BookingForm";
import JoystickLoader from "@/components/ui/JoystickLoader";
import { CONSOLE_IMAGES } from "@/constants/images";

import { PRODUCTS } from "@/constants/products";
import { getCatalogSettings } from "@/services/catalog-settings";
import { StockService } from "@/services/stock";
import { BUNDLES } from "@/constants/bundles";

// Helper to determine parent category
const getCategoryFromId = (id: string): 'ps5' | 'ps4' | 'xbox' | 'default' => {
    const lower = id.toLowerCase();
    if (lower.includes('ps5')) return 'ps5';
    if (lower.includes('ps4')) return 'ps4';
    if (lower.includes('xbox')) return 'xbox';
    return 'default';
};

export default function RentPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const unwrappedParams = use(params);
    const unwrappedSearchParams = use(searchParams);
    const id = unwrappedParams.id;
    const plan = typeof unwrappedSearchParams.plan === 'string' ? unwrappedSearchParams.plan : 'DAILY';

    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [kycStatus, setKycStatus] = useState({ aadhar: true }); // Mock Status
    const [mainImage, setMainImage] = useState("");

    // Fetch Product Data Logic
    useEffect(() => {
        const loadProduct = () => {
            // 1. Handle Bundles
            if (id === 'bundle') {
                const bundleId = unwrappedSearchParams.id as string;
                const bundle = BUNDLES.find(b => b.id === bundleId);
                if (bundle) {
                    const finalProduct = {
                        id: bundle.id,
                        name: bundle.name,
                        description: bundle.description,
                        image: bundle.image,
                        price: bundle.price,
                        weeklyPrice: bundle.price * 7, // Simulated
                        monthlyPrice: bundle.price * 30, // Simulated
                        features: bundle.items,
                        isBundle: true
                    };
                    setProduct(finalProduct);
                    setMainImage(finalProduct.image);
                    setLoading(false);
                    return;
                }
            }

            // 1. Try to get real stock item
            const stockItems = StockService.getItems();
            const stockItem = stockItems.find(i => i.id === id);

            // 2. Determine base category for Rich Data (features, description)
            const category = getCategoryFromId(id);
            const richData = PRODUCTS[category] || PRODUCTS["default"];

            // 3. Determine Pricing
            const catalog = getCatalogSettings();
            // @ts-ignore
            const pricing = catalog[category]; // might be undefined if default/unknown

            // 4. Construct Final Product Object
            const finalProduct = {
                ...richData, // Use rich data as base (features, description, thumbs)
                id: id,
                // Override name/image from Stock if available
                name: stockItem ? stockItem.name : richData.name,
                image: stockItem ? stockItem.image : richData.image,

                // Override prices from Catalog if available
                price: pricing ? pricing.daily.price : null,
                weeklyPrice: pricing ? pricing.weekly.price : null,
                monthlyPrice: pricing ? pricing.monthly.price : null,
                isBundle: false
            };

            setProduct(finalProduct);
            setMainImage(finalProduct.image);
            setLoading(false);
        };

        loadProduct();
    }, [id]);


    // KYC Protection (Deep Link Check)
    useEffect(() => {
        const checkKYC = async () => {
            const { createClient } = await import("@/utils/supabase/client");
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: profile } = await supabase.from('profiles').select('kyc_status').eq('id', user.id).single();
            if (profile?.kyc_status !== 'approved') {
                // Redirect handled in main layout or here
                // window.location.href = '/kyc'; 
                // Commenting out forced redirect to allow viewing, but blocking booking happens in form
            }
        };
        checkKYC();
    }, []);

    if (!product) return <div className="min-h-screen pt-24"><JoystickLoader /></div>;

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {/* Back Link */}
            <Link href="/rental" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#8B5CF6] mb-8 transition-colors">
                <ArrowLeft size={18} /> Back to Catalog
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

                {/* Left Column: Product Visuals & Details */}
                <div className="lg:col-span-7 space-y-8">
                    {/* Main Image Stage */}
                    <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden aspect-video flex items-center justify-center relative group">
                        <div className="absolute inset-0 bg-transparent opacity-50" />
                        <img
                            src={mainImage || product.image}
                            alt={product.name}
                            className="w-full h-full object-cover relative z-10 group-hover:scale-105 transition-transform duration-500"
                        />
                    </div>

                    {/* Thumbnails */}
                    {product.thumbs && (
                        <div className="flex gap-4">
                            {product.thumbs.map((thumb: string, i: number) => (
                                <div
                                    key={i}
                                    onClick={() => setMainImage(thumb)}
                                    className={`w-24 h-24 bg-[#0a0a0a] border rounded-xl overflow-hidden cursor-pointer transition-colors ${mainImage === thumb ? 'border-[#8B5CF6] ring-1 ring-[#8B5CF6]' : 'border-white/10 hover:border-[#8B5CF6]'}`}
                                >
                                    <img src={thumb} alt={`View ${i}`} className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Details Section */}
                    <div className="pt-8 border-t border-white/10">
                        <h2 className="text-2xl font-bold text-white mb-6">Device Details</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                            {product.features && product.features.map((feature: string, i: number) => (
                                <div key={i} className="flex items-center gap-3 bg-white/5 p-4 rounded-xl">
                                    <CheckCircle size={18} className="text-[#10B981]" />
                                    <span className="text-gray-300">{feature}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-gray-400 leading-relaxed">{product.description}</p>
                    </div>
                </div>

                {/* Right Column: Booking Panel */}
                <div className="lg:col-span-5">
                    <div className="sticky top-24 space-y-6">

                        {/* Loading State or Booking Form */}
                        {loading ? (
                            <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-12 flex flex-col items-center justify-center min-h-[500px]">
                                <JoystickLoader />
                                <p className="text-gray-400 mt-4 text-sm">Checking availability...</p>
                            </div>
                        ) : (
                            <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-1 overflow-hidden shadow-2xl relative">
                                {/* Header Strip */}
                                <div className="bg-[#101010] p-4 flex justify-between items-center border-b border-white/5">
                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Booking Panel</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                                        <span className="text-[#10B981] text-xs font-bold">In Stock</span>
                                    </div>
                                </div>

                                <div className="p-1">
                                    {/* Pass rate info correctly. If price is null (contact us), BookingForm needs to handle it or we show contact button */}
                                    <BookingForm
                                        product={{
                                            ...product,
                                            rate: product.price || 0, // Fallback to 0 if null
                                            weeklyRate: product.weeklyPrice || 0,
                                            monthlyRate: product.monthlyPrice || 0,
                                            id: id
                                        }}
                                        initialPlan={plan}
                                    />
                                </div>

                                {/* KYC Status Footer */}
                                <div className="bg-[#101010] p-6 border-t border-white/5">
                                    <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-wider">KYC Requirement</h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-400 text-sm flex items-center gap-2">
                                                <Info size={14} /> ID Proof (Aadhaar)
                                            </span>
                                            {kycStatus.aadhar ? (
                                                <span className="text-[#10B981] text-xs font-bold flex items-center gap-1"><CheckCircle size={14} /> VERIFIED</span>
                                            ) : (
                                                <span className="text-gray-500 text-xs text-right">Pending Upload</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Support Box */}
                        <div className="bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 rounded-xl p-4 flex items-start gap-4">
                            <div className="bg-[#8B5CF6]/20 p-2 rounded-lg text-[#8B5CF6]">
                                <Wifi size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-sm">Need Help?</h4>
                                <p className="text-xs text-gray-400 mt-1">Chat with our gaming experts if you are unsure which console fits your weekend plans.</p>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
