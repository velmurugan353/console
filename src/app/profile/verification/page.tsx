"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck, MapPin, FileText, User, Smartphone, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function VerificationDossierPage() {
    const [kycRecord, setKycRecord] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const fetchDossier = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/login");
                return;
            }

            // Fetch latest KYC submission
            const { data } = await supabase.from('kyc')
                .select('*')
                .eq('user_id', session.user.id)
                .order('submitted_at', { ascending: false })
                .limit(1)
                .single();

            setKycRecord(data);
            setLoading(false);
        };
        fetchDossier();
    }, [router, supabase]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#A855F7]" size={40} />
            </div>
        );
    }

    if (!kycRecord) {
        return (
            <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white font-display p-4">
                <ShieldCheck size={64} className="text-gray-700 mb-6" />
                <h1 className="text-2xl font-black uppercase tracking-tighter mb-2">No Dossier Found</h1>
                <p className="text-gray-500 mb-8 max-w-md text-center">You have not submitted any verification data yet. Initiate the clearance protocol to proceed.</p>
                <Link href="/kyc">
                    <button className="px-8 py-4 bg-[#A855F7] text-white font-black uppercase tracking-widest rounded-xl hover:bg-[#9333ea] transition-all">
                        Start Verification
                    </button>
                </Link>
                <Link href="/profile" className="mt-8 text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest">
                    Return to Profile
                </Link>
            </div>
        );
    }

    const { status, details } = kycRecord;
    const statusColor = status === 'approved' || status === 'verified' ? 'text-[#39ff14]' : status === 'rejected' ? 'text-red-500' : 'text-yellow-500';
    const statusBorder = status === 'approved' || status === 'verified' ? 'border-[#39ff14]/30' : status === 'rejected' ? 'border-red-500/30' : 'border-yellow-500/30';
    const statusBg = status === 'approved' || status === 'verified' ? 'bg-[#39ff14]/10' : status === 'rejected' ? 'bg-red-500/10' : 'bg-yellow-500/10';

    return (
        <div className="min-h-screen bg-[#050505] text-white font-display p-4 py-8 md:p-12">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/profile" className="p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors group">
                        <ArrowLeft size={20} className="text-gray-400 group-hover:text-white" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black uppercase italic tracking-tighter">Verification <span className="text-[#A855F7]">Dossier</span></h1>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">ID: {kycRecord.id} // <span className={statusColor}>{status}</span></p>
                    </div>
                </div>

                {/* Status Card */}
                <div className={`p-8 rounded-[2rem] border ${statusBorder} ${statusBg} relative overflow-hidden`}>
                    <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${statusBg} ${statusColor} shrink-0`}>
                            {status === 'rejected' ? <AlertCircle size={32} /> : status === 'approved' ? <CheckCircle2 size={32} /> : <ShieldCheck size={32} />}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-black uppercase tracking-wide mb-2">Clearance Status: <span className={statusColor}>{status}</span></h2>
                            <p className="text-sm opacity-80 max-w-xl">
                                {status === 'approved' && "Identity verified. You have full access to rental operations."}
                                {status === 'pending' && "Your documents are currently under analysis. Estimated completion: 5-24 hours."}
                                {status === 'rejected' && <>Verification failed. Reason: <b className="text-white">{details?.rejection_reason || "Document mismatch"}</b></>}
                            </p>
                            {status === 'rejected' && (
                                <Link href="/kyc">
                                    <button className="mt-4 px-6 py-2 bg-red-500 text-white font-bold uppercase text-xs rounded-lg hover:bg-red-600 transition-colors">
                                        Re-Submit Documents
                                    </button>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Personal Data */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Subject Identity</h3>
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 space-y-4">
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
                                <User size={20} className="text-gray-400" />
                                <div>
                                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Full Name</div>
                                    <div className="font-bold">{kycRecord.user_name}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
                                <Smartphone size={20} className="text-gray-400" />
                                <div>
                                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Mobile Contacts</div>
                                    <div className="font-bold">{details?.phone}</div>
                                    {details?.phone2 && <div className="text-xs text-gray-400">{details.phone2} (Alt)</div>}
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
                                <MapPin size={20} className="text-gray-400" />
                                <div>
                                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Residential Coordinates</div>
                                    <div className="font-bold text-sm leading-relaxed mt-1">
                                        {details?.address}<br />
                                        {details?.city}, {details?.state} - {details?.pincode}<br />
                                        {details?.country}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Document Vault */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Evidence Vault</h3>
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 space-y-6">

                            {/* Doc 1 */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-black uppercase text-[#A855F7] tracking-widest">{kycRecord.document_type}</span>
                                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400">{kycRecord.id_number}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {details?.id_front_url && (
                                        <div className="aspect-[3/2] bg-black rounded-lg overflow-hidden border border-white/10 relative group">
                                            <img src={details.id_front_url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute bottom-2 left-2 text-[8px] font-black uppercase bg-black/50 backdrop-blur px-2 py-1 rounded">Front</div>
                                        </div>
                                    )}
                                    {details?.id_back_url && (
                                        <div className="aspect-[3/2] bg-black rounded-lg overflow-hidden border border-white/10 relative group">
                                            <img src={details.id_back_url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute bottom-2 left-2 text-[8px] font-black uppercase bg-black/50 backdrop-blur px-2 py-1 rounded">Back</div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Doc 2 */}
                            {details?.document_type_2 && (
                                <div className="pt-6 border-t border-white/5">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-black uppercase text-[#A855F7] tracking-widest">{details.document_type_2}</span>
                                        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400">{details.id_number_2}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {details?.id_front_url_2 && (
                                            <div className="aspect-[3/2] bg-black rounded-lg overflow-hidden border border-white/10 relative group">
                                                <img src={details.id_front_url_2} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                                <div className="absolute bottom-2 left-2 text-[8px] font-black uppercase bg-black/50 backdrop-blur px-2 py-1 rounded">Front</div>
                                            </div>
                                        )}
                                        {details?.id_back_url_2 && (
                                            <div className="aspect-[3/2] bg-black rounded-lg overflow-hidden border border-white/10 relative group">
                                                <img src={details.id_back_url_2} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                                <div className="absolute bottom-2 left-2 text-[8px] font-black uppercase bg-black/50 backdrop-blur px-2 py-1 rounded">Back</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Selfie */}
                            {details?.selfie_url && (
                                <div className="pt-6 border-t border-white/5">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-black uppercase text-[#A855F7] tracking-widest">Biometric Capture</span>
                                    </div>
                                    <div className="aspect-square w-1/3 bg-black rounded-lg overflow-hidden border border-white/10 relative group">
                                        <img src={details.selfie_url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
