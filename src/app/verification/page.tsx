"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, ChevronRight, Fingerprint, ScanEye, FileCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function VerificationHub() {
    const [status, setStatus] = useState<'loading' | 'unverified' | 'pending' | 'verified' | 'rejected'>('loading');
    const [user, setUser] = useState<any>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkStatus = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }
            setUser(user);

            // Fetch KYC Status
            const { data: kyc } = await supabase
                .from('kyc')
                .select('status')
                .eq('user_id', user.id)
                .maybeSingle();

            if (kyc) {
                setStatus(kyc.status as any);
            } else {
                // Check profile if no direct KYC record (fallback)
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('kyc_status')
                    .eq('id', user.id)
                    .maybeSingle();

                setStatus((profile?.kyc_status as any) || 'unverified');
            }
        };
        checkStatus();
    }, [router]);

    const variants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-[#030303] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#A855F7]" size={40} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#030303] text-white font-sans overflow-hidden relative">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.05)_0%,rgba(0,0,0,0)_60%)]" />
            <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-[#A855F7]/30 to-transparent" />

            <div className="max-w-6xl mx-auto px-6 py-24 relative z-10">

                {/* Header */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={variants}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A855F7]/5 border border-[#A855F7]/20 text-[#A855F7] text-[10px] font-black uppercase tracking-[0.2em] mb-6 shadow-[0_0_20px_rgba(168,85,247,0.1)]">
                        <ShieldCheck size={14} /> Security Protocol
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase mb-6">
                        Citizen <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A855F7] to-white">Clearance</span> Hub
                    </h1>
                    <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">
                        Access to high-tier rentals and marketplace transactions requires verified identity clearance.
                    </p>
                </motion.div>

                {/* Status Card */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={variants}
                    transition={{ delay: 0.2 }}
                    className="max-w-3xl mx-auto"
                >
                    <div className={`relative overflow-hidden rounded-3xl border p-12 text-center transition-all duration-500 mb-12
                        ${status === 'verified' ? 'bg-[#39ff14]/5 border-[#39ff14]/20 shadow-[0_0_50px_rgba(57,255,20,0.1)]' :
                            status === 'pending' ? 'bg-yellow-500/5 border-yellow-500/20' :
                                'bg-[#A855F7]/5 border-[#A855F7]/20'}
                    `}>
                        {/* Status Icon */}
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 relative
                            ${status === 'verified' ? 'bg-[#39ff14]/10 text-[#39ff14]' :
                                status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                    'bg-[#A855F7]/10 text-[#A855F7]'}
                        `}>
                            {status === 'verified' && <ShieldCheck size={40} />}
                            {status === 'pending' && <Loader2 size={40} className="animate-spin" />}
                            {status === 'unverified' && <ScanEye size={40} />}
                            {status === 'rejected' && <Lock size={40} />}

                            {/* Pulse Effect */}
                            <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-current" />
                        </div>

                        <h2 className="text-3xl font-black uppercase tracking-tight mb-2">
                            {status === 'verified' ? "Clearance Granted" :
                                status === 'pending' ? "Verification In Progress" :
                                    status === 'rejected' ? "Clearance Denied" : "Unverified Citizen"}
                        </h2>

                        <p className="text-gray-400 font-mono text-sm uppercase tracking-widest mb-8">
                            {status === 'verified' ? "You have full access to all platform protocols." :
                                status === 'pending' ? "Our neural network is processing your biometric submission." :
                                    status === 'rejected' ? "Your submission was rejected. Please review protocols and retry." :
                                        "Initialize the verification wizard to upgrade your access level."}
                        </p>

                        {/* Action Buutons */}
                        {status === 'unverified' || status === 'rejected' ? (
                            <Link href="/kyc">
                                <button className="px-10 py-4 bg-[#A855F7] hover:bg-[#9333ea] text-white font-black uppercase tracking-widest rounded-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(168,85,247,0.3)] flex items-center gap-3 mx-auto">
                                    Initialize Verification <ChevronRight size={18} />
                                </button>
                            </Link>
                        ) : status === 'verified' ? (
                            <Link href="/rental">
                                <button className="px-10 py-4 bg-[#39ff14] hover:bg-[#32e612] text-black font-black uppercase tracking-widest rounded-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(57,255,20,0.3)] flex items-center gap-3 mx-auto">
                                    Browse Fleet <ChevronRight size={18} />
                                </button>
                            </Link>
                        ) : (
                            <button disabled className="px-10 py-4 bg-white/5 text-gray-500 font-black uppercase tracking-widest rounded-xl cursor-not-allowed mx-auto">
                                Processing...
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* Features Grid */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={variants}
                    transition={{ delay: 0.4 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto"
                >
                    {[
                        { icon: Fingerprint, title: "Biometric Lock", desc: "Advanced AI encryption secures your personal data vectors." },
                        { icon: FileCheck, title: "Instant Approval", desc: "Automated neural checks provide clearance in minutes." },
                        { icon: ShieldCheck, title: "Fraud Prevention", desc: "Identity protocols ensure a trusted marketplace ecosystem." }
                    ].map((feature, i) => (
                        <div key={i} className="bg-[#0A0A0A] border border-white/5 p-8 rounded-2xl hover:border-[#A855F7]/30 transition-colors group">
                            <feature.icon className="text-gray-600 mb-4 group-hover:text-[#A855F7] transition-colors" size={32} />
                            <h3 className="text-xl font-black uppercase italic tracking-tight mb-2">{feature.title}</h3>
                            <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </motion.div>

            </div>
        </div>
    );
}
