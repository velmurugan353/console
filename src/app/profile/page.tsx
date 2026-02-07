"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, User, Mail, ShieldCheck, Gamepad2, History, Phone, FileText } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [kycRecord, setKycRecord] = useState<any>(null);
    const [rentals, setRentals] = useState<any[]>([]);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const getUserData = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/login");
                return;
            }
            setUser(session.user);

            // 1. Fetch extended profile (for KYC status)
            const { data: userProfile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
            setProfile(userProfile);

            // 1.5 Fetch latest KYC Record for details
            const { data: kycData } = await supabase.from('kyc').select('*').eq('user_id', session.user.id).order('submitted_at', { ascending: false }).limit(1).single();
            setKycRecord(kycData);

            // 2. Fetch Rentals
            const { data: userRentals } = await supabase.from('rentals').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false });
            if (userRentals) setRentals(userRentals);

            // 3. Fetch Orders (matching by email as per mock schema)
            const { data: userOrders } = await supabase.from('orders').select('*').eq('user_email', session.user.email).order('created_at', { ascending: false });
            if (userOrders) setOrders(userOrders);

            setLoading(false);
        };
        getUserData();
    }, [router]);

    const handleSignOut = async () => {
        setLoading(true);
        await supabase.auth.signOut();
        router.push("/");
        router.refresh();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#A855F7]" size={40} />
            </div>
        );
    }

    // Derived Stats
    const activeMissions = rentals.filter(r => r.status === 'active' || r.status === 'overdue').length;
    const kycStatus = profile?.kyc_status || 'unverified';

    return (
        <div className="min-h-screen bg-[#050505] pt-32 pb-12 px-4 font-display">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#A855F7]/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#0A0A0A] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl"
                >
                    {/* Header/Cover */}
                    <div className="h-64 bg-gradient-to-r from-[#A855F7] to-[#601cc9] relative">
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
                        <div className="absolute bottom-0 left-0 w-full p-8 flex items-end translate-y-1/2">
                            <div className="w-32 h-32 rounded-3xl bg-[#0A0A0A] border-4 border-[#0A0A0A] overflow-hidden shadow-2xl shrink-0">
                                {user?.user_metadata?.avatar_url ? (
                                    <img src={user.user_metadata.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-[#1A1A1A] flex items-center justify-center">
                                        <img src="/images/default-avatar.svg" alt="" className="w-full h-full object-cover p-4" />
                                    </div>
                                )}
                            </div>
                            <div className="ml-6 mb-2 pb-1">
                                <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase drop-shadow-lg">
                                    {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
                                </h1>
                                <div className="flex items-center gap-2 mt-2">
                                    {kycStatus === 'verified' || kycStatus === 'approved' ? (
                                        <div className="flex items-center gap-1 bg-[#0A0A0A]/50 backdrop-blur px-3 py-1 rounded-full border border-[#39ff14]/30">
                                            <ShieldCheck size={14} className="text-[#39ff14]" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#39ff14]">Verified Operative</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 bg-[#0A0A0A]/50 backdrop-blur px-3 py-1 rounded-full border border-yellow-500/30">
                                            <ShieldCheck size={14} className="text-yellow-500" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-yellow-500">Pending Clearance</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="pt-40 p-8 md:p-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Account Details */}
                            <div className="space-y-6">
                                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#A855F7] mb-4">Account Intelligence</h2>

                                <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-6">
                                    {/* Email */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                                            <Mail size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-500">Comms Link</div>
                                            <div className="text-sm text-white font-medium">{user?.email}</div>
                                        </div>
                                    </div>

                                    {/* Mobile Vectors */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                                            <Phone size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-500">Contact Vectors</div>
                                            <div className="text-sm text-white font-medium">{kycRecord?.details?.phone || 'Not Linked'}</div>
                                            {kycRecord?.details?.phone2 && (
                                                <div className="text-xs text-gray-400 font-medium mt-0.5 px-2 py-0.5 rounded bg-white/5 border border-white/5 inline-block">
                                                    Alt: {kycRecord?.details?.phone2}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Identity Protocols */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-500">Identity Protocols</div>
                                            <div className="flex flex-col gap-1 mt-1">
                                                <div className="text-sm text-white font-medium flex items-center gap-2">
                                                    1. {kycRecord?.document_type || 'N/A'}
                                                </div>
                                                {kycRecord?.details?.document_type_2 && (
                                                    <div className="text-sm text-gray-400 font-medium flex items-center gap-2">
                                                        2. {kycRecord?.details?.document_type_2}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* KYC Status Badge */}
                                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                                        <div>
                                            <div className="text-[9px] font-black uppercase tracking-widest text-gray-500">Clearance Level</div>
                                            <div className={`text-sm font-bold uppercase tracking-wider mt-1 ${kycStatus === 'verified' || kycStatus === 'approved' ? 'text-green-500' :
                                                kycStatus === 'rejected' ? 'text-red-500' : 'text-yellow-500'
                                                }`}>
                                                {kycStatus}
                                            </div>
                                        </div>
                                        {kycStatus !== 'verified' && kycStatus !== 'approved' ? (
                                            <button
                                                onClick={() => router.push("/kyc")}
                                                className="px-4 py-2 bg-[#A855F7] hover:bg-[#9333ea] text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-[#A855F7]/20"
                                            >
                                                Verify Now
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => router.push("/profile/verification")}
                                                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-2"
                                            >
                                                <FileText size={12} />
                                                View Dossier
                                            </button>
                                        )}
                                        {/* Always show for pending/rejected too if they want to check details */}
                                        {(kycStatus === 'pending' || kycStatus === 'rejected') && (
                                            <button
                                                onClick={() => router.push("/profile/verification")}
                                                className="ml-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-2"
                                            >
                                                <FileText size={12} />
                                                Check Status
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={handleSignOut}
                                    className="w-full py-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-black uppercase tracking-[0.2em] rounded-2xl flex items-center justify-center gap-3 transition-all group"
                                >
                                    <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
                                    <span>Terminate Session</span>
                                </button>
                            </div>

                            {/* Activity */}
                            <div className="space-y-6">
                                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#A855F7] mb-4">Recent Deployments</h2>

                                <div className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col space-y-4 min-h-[200px]">
                                    {rentals.length > 0 ? (
                                        <div className="space-y-4">
                                            {rentals.slice(0, 3).map(rental => (
                                                <div key={rental.id} className="flex items-center gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0">
                                                    <div className="w-12 h-12 bg-black rounded-lg overflow-hidden border border-white/10">
                                                        <img src={rental.product?.images?.[0] || "/images/products/ps5.png"} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <div className="text-xs font-bold text-white max-w-[150px] truncate">{rental.product?.name || "Unknown Device"}</div>
                                                        <div className={`text-[10px] font-black uppercase tracking-widest ${rental.status === 'active' ? 'text-green-500' :
                                                            rental.status === 'overdue' ? 'text-red-500' : 'text-gray-500'
                                                            }`}>{rental.status}</div>
                                                    </div>
                                                </div>
                                            ))}
                                            {rentals.length > 3 && (
                                                <div className="text-center text-[10px] text-gray-500 pt-2">
                                                    +{rentals.length - 3} older deployments
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center h-full py-8">
                                            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4">
                                                <History size={24} className="text-gray-700" />
                                            </div>
                                            <div className="text-sm text-gray-400 font-medium">No active missions found.</div>
                                            <button
                                                onClick={() => router.push("/rental")}
                                                className="px-6 py-2 bg-[#A855F7]/20 hover:bg-[#A855F7]/30 border border-[#A855F7]/30 text-[#A855F7] text-[10px] font-black uppercase tracking-[0.2em] rounded-lg transition-all"
                                            >
                                                Browse Gear
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Secret Stats */}
                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { label: "Missions", value: rentals.length.toString(), icon: Gamepad2 },
                        { label: "Clearance", value: kycStatus === 'verified' ? 'Level 2' : 'Level 1', icon: ShieldCheck },
                        { label: "Status", value: profile?.status || "Active", icon: ShieldCheck },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i }}
                            className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 text-center"
                        >
                            <stat.icon size={20} className="mx-auto text-gray-700 mb-3" />
                            <div className="text-xl font-black text-white italic tracking-tighter uppercase">{stat.value}</div>
                            <div className="text-[8px] font-black text-gray-600 uppercase tracking-[0.2em] mt-1">{stat.label}</div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
