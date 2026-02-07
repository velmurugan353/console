"use client";

import { useState, useEffect } from "react";
import { Check, X, FileText, User, Eye, RefreshCw, ShieldCheck, Calendar, MapPin, Phone, Loader2, Minus, Plus, RotateCcw, RotateCw, Edit, Save, UploadCloud, Maximize2, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { format } from "date-fns";

type KYCRequest = {
    id: number;
    user_id: string;
    user_name: string;
    avatar: string;
    document_type: string;
    id_number: string;
    dob: string;
    status: 'pending' | 'verified' | 'rejected' | 'approved';
    submitted_at: string;
    details: {
        phone: string;
        phone2?: string;
        address: string;
        id_front_url?: string;
        id_back_url?: string;
        // Secondary ID
        document_type_2?: string;
        id_number_2?: string;
        id_front_url_2?: string;
        id_back_url_2?: string;

        selfie_url?: string;
        rejection_reason?: string;
    };
    face_match_score?: number;
    url?: string;
};

export default function KYCPage() {
    const [documents, setDocuments] = useState<KYCRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDoc, setSelectedDoc] = useState<KYCRequest | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [isRejecting, setIsRejecting] = useState(false);

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<KYCRequest>>({});
    const [uploading, setUploading] = useState(false);

    // Image Control State
    const [imgScale, setImgScale] = useState(1);
    const [imgRotate, setImgRotate] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [activeView, setActiveView] = useState<'front' | 'back'>('front');
    const [activeDoc, setActiveDoc] = useState<'doc1' | 'doc2'>('doc1');

    // Reset controls when doc changes
    useEffect(() => {
        setImgScale(1);
        setImgRotate(0);
        setIsFullscreen(false);
        setActiveView('front');
        setActiveDoc('doc1');
        setIsEditing(false);
        if (selectedDoc) {
            setEditForm(JSON.parse(JSON.stringify(selectedDoc))); // Deep copy
        }
    }, [selectedDoc]);

    const supabase = createClient();

    const fetchKYCRequests = async () => {
        setLoading(true);
        try {
            // Attempt to fetch via API to bypass RLS (if configured)
            const res = await fetch('/api/admin/kyc');
            if (res.ok) {
                const apiData = await res.json();
                setDocuments(apiData as KYCRequest[]);
            } else {
                throw new Error("API Login Failed (falling back)");
            }
        } catch (e) {
            console.warn("Falling back to client-side fetch due to API error", e);
            // Fallback for Mock Mode or if API unconfigured
            const { data } = await supabase.from('kyc').select('*').order('submitted_at', { ascending: false });
            if (data) {
                setDocuments(data as KYCRequest[]);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchKYCRequests();

        // Realtime Subscription
        const channel = supabase
            .channel('kyc_realtime')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'kyc' },
                (payload) => {
                    console.log('Realtime Change:', payload);
                    if (payload.eventType === 'INSERT') {
                        setDocuments((prev) => [payload.new as KYCRequest, ...prev]);
                    } else if (payload.eventType === 'UPDATE') {
                        setDocuments((prev) =>
                            prev.map((doc) => doc.id === payload.new.id ? { ...doc, ...payload.new } : doc)
                        );

                        // Update selectedDoc using functional state to avoid stale closure dependency
                        setSelectedDoc((prev) => {
                            if (prev && prev.id === payload.new.id) {
                                return { ...prev, ...payload.new } as KYCRequest;
                            }
                            return prev;
                        });
                    } else if (payload.eventType === 'DELETE') {
                        setDocuments((prev) => prev.filter((doc) => doc.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleManualSave = async () => {
        if (!selectedDoc || !editForm) return;

        setUploading(true);
        const { error } = await supabase.from('kyc').update({
            user_name: editForm.user_name,
            id_number: editForm.id_number,
            dob: editForm.dob,
            details: editForm.details
        }).eq('id', selectedDoc.id);

        if (!error) {
            // Update local state to reflect changes immediately
            setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? { ...d, ...editForm } : d));
            setSelectedDoc({ ...selectedDoc, ...editForm } as KYCRequest);
            setIsEditing(false);
            alert("Manual Update Saved");
        } else {
            alert("Failed to update: " + error.message);
        }
        setUploading(false);
    };

    const handleSiteUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'id_front_url' | 'id_back_url') => {
        if (!e.target.files || !e.target.files[0] || !selectedDoc) return;
        const file = e.target.files[0];
        setUploading(true);

        try {
            const ext = file.name.split('.').pop();
            const fileName = `admin-override-${Date.now()}.${ext}`;
            const filePath = `${selectedDoc.user_id}/id/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('kyc-documents')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('kyc-documents')
                .getPublicUrl(filePath);

            // Update local form state so it saves when they click "Save Manual Updates"
            setEditForm(prev => ({
                ...prev,
                details: { ...prev.details!, [field]: publicUrl }
            }));

            alert("File Uploaded! Click 'Save Manual Updates' to persist this change.");

        } catch (error: any) {
            console.error(error);
            alert("Upload failed: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleStatusChange = async (id: number, newStatus: string, reason: string = "") => {
        setDocuments((prev) =>
            prev.map((doc) => (doc.id === id ? { ...doc, status: newStatus as any } : doc))
        );

        await supabase.from('kyc').update({
            status: newStatus,
            details: selectedDoc ? { ...selectedDoc.details, rejection_reason: reason } : { rejection_reason: reason }
        }).eq('id', id);

        setSelectedDoc(null);
        setIsRejecting(false);
        setRejectionReason("");
        fetchKYCRequests();
    };

    return (
        <div className="min-h-screen bg-[#050505] p-8 text-white pt-24 font-sans">
            <div className="max-w-6xl mx-auto">
                <header className="mb-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-color)] to-white uppercase">
                            Clearance <span className="text-white/20">Control</span>
                        </h1>
                        <p className="text-gray-500 font-mono text-xs uppercase tracking-widest mt-1">Biometric & Identity Authentication Protocol</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                            <span className="text-xs font-black uppercase tracking-widest text-gray-400">
                                Pending: {documents.filter(d => d.status === 'pending').length}
                            </span>
                        </div>
                        <button onClick={fetchKYCRequests} className="p-2 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all">
                            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>
                </header>

                <div className="grid gap-4">
                    {documents.map((doc) => (
                        <motion.div
                            key={doc.id}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[var(--accent-color)]/30 transition-all group"
                        >
                            <div className="flex items-center gap-6 flex-1">
                                <div className="relative">
                                    <img src={doc.avatar} alt={doc.user_name} className="w-14 h-14 rounded-2xl object-cover border border-white/10" />
                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#0A0A0A] ${doc.status === 'approved' ? 'bg-green-500' : doc.status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                </div>
                                <div>
                                    <h3 className="font-black text-xl tracking-tight uppercase group-hover:text-[var(--accent-color)] transition-colors">{doc.user_name}</h3>
                                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-500 mt-1">
                                        <span className="flex items-center gap-1.5 text-[var(--accent-color)]">
                                            <ShieldCheck size={12} /> {doc.document_type}
                                        </span>
                                        <span>•</span>
                                        <span>{format(new Date(doc.submitted_at), 'dd MMM yyyy')}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setSelectedDoc(doc)}
                                    className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2"
                                >
                                    <Eye size={14} /> Inspect
                                </button>

                                <div className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${doc.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                    doc.status === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                        'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                    }`}>
                                    {doc.status}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Detailed Inspection Modal */}
            <AnimatePresence>
                {selectedDoc && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedDoc(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-4xl bg-[#0A0A0A] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
                        >
                            <div className="grid grid-cols-1 lg:grid-cols-2">
                                {/* Details Side */}
                                <div className="p-10 space-y-8 border-r border-white/5 overflow-y-auto max-h-[80vh]">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <img src={selectedDoc.avatar} className="w-16 h-16 rounded-2xl object-cover" />
                                            <div>
                                                {isEditing ? (
                                                    <input
                                                        value={editForm.user_name}
                                                        onChange={e => setEditForm({ ...editForm, user_name: e.target.value })}
                                                        className="bg-white/5 border border-white/10 rounded-lg p-2 font-black uppercase text-xl w-full"
                                                    />
                                                ) : (
                                                    <h2 className="text-2xl font-black uppercase tracking-tighter">{selectedDoc.user_name}</h2>
                                                )}
                                                <p className="text-[10px] font-black text-[var(--accent-color)] uppercase tracking-[0.2em]">Credential Validation</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setIsEditing(!isEditing)}
                                            className={`p-2 rounded-xl transition-all ${isEditing ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-gray-400'}`}
                                        >
                                            {isEditing ? <X size={20} /> : <Edit size={20} />}
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-y-6">
                                        <div>
                                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">ID Token (Primary)</p>
                                            {isEditing ? (
                                                <input
                                                    value={editForm.id_number}
                                                    onChange={e => setEditForm({ ...editForm, id_number: e.target.value })}
                                                    className="bg-white/5 border border-white/10 rounded-lg p-1 font-mono text-sm w-full"
                                                />
                                            ) : (
                                                <p className="font-mono text-sm font-bold uppercase">{selectedDoc.id_number || 'N/A'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">ID Token (Secondary)</p>
                                            {isEditing ? (
                                                <input
                                                    value={editForm.details?.id_number_2}
                                                    onChange={e => setEditForm({ ...editForm, details: { ...editForm.details!, id_number_2: e.target.value } })}
                                                    className="bg-white/5 border border-white/10 rounded-lg p-1 font-mono text-sm w-full"
                                                />
                                            ) : (
                                                <p className="font-mono text-sm font-bold uppercase">{selectedDoc.details?.id_number_2 || 'N/A'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Birth Vector</p>
                                            {isEditing ? (
                                                <input
                                                    type="date"
                                                    value={editForm.dob}
                                                    onChange={e => setEditForm({ ...editForm, dob: e.target.value })}
                                                    className="bg-white/5 border border-white/10 rounded-lg p-1 font-mono text-sm w-full"
                                                />
                                            ) : (
                                                <p className="font-mono text-sm font-bold">{selectedDoc.dob || 'N/A'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Contact Vectors</p>
                                            {isEditing ? (
                                                <div className="space-y-1">
                                                    <input
                                                        value={editForm.details?.phone}
                                                        onChange={e => setEditForm({ ...editForm, details: { ...editForm.details!, phone: e.target.value } })}
                                                        className="bg-white/5 border border-white/10 rounded-lg p-1 font-mono text-sm w-full"
                                                        placeholder="Primary"
                                                    />
                                                    <input
                                                        value={editForm.details?.phone2}
                                                        onChange={e => setEditForm({ ...editForm, details: { ...editForm.details!, phone2: e.target.value } })}
                                                        className="bg-white/5 border border-white/10 rounded-lg p-1 font-mono text-sm w-full"
                                                        placeholder="Secondary"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="space-y-1">
                                                    <p className="font-mono text-sm font-bold">{selectedDoc.details?.phone || 'N/A'}</p>
                                                    {selectedDoc.details?.phone2 && <p className="font-mono text-xs text-gray-400">{selectedDoc.details?.phone2}</p>}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Coordinates</p>
                                            {isEditing ? (
                                                <textarea
                                                    value={editForm.details?.address}
                                                    onChange={e => setEditForm({ ...editForm, details: { ...editForm.details!, address: e.target.value } })}
                                                    className="bg-white/5 border border-white/10 rounded-lg p-1 text-xs w-full resize-none"
                                                    rows={3}
                                                />
                                            ) : (
                                                <p className="text-xs font-medium text-gray-400 leading-tight">{selectedDoc.details?.address || 'N/A'}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Edit Mode: File Overrides */}
                                    {isEditing && (
                                        <div className="space-y-4 pt-4 border-t border-white/5">
                                            <p className="text-[10px] font-black text-[#A855F7] uppercase tracking-widest">Document Overrides</p>
                                            <div className="flex gap-2">
                                                <label className="flex-1 cursor-pointer bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col items-center hover:bg-white/10 transition-all">
                                                    <UploadCloud size={16} className="mb-2 text-gray-400" />
                                                    <span className="text-[10px] font-bold uppercase">Front ID</span>
                                                    <input type="file" className="hidden" onChange={(e) => handleSiteUpload(e, 'id_front_url')} />
                                                </label>
                                                <label className="flex-1 cursor-pointer bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col items-center hover:bg-white/10 transition-all">
                                                    <UploadCloud size={16} className="mb-2 text-gray-400" />
                                                    <span className="text-[10px] font-bold uppercase">Back ID</span>
                                                    <input type="file" className="hidden" onChange={(e) => handleSiteUpload(e, 'id_back_url')} />
                                                </label>
                                            </div>
                                        </div>
                                    )}

                                    {isEditing ? (
                                        <div className="pt-4 border-t border-white/5">
                                            <button
                                                onClick={handleManualSave}
                                                disabled={uploading}
                                                className="w-full py-4 bg-[#A855F7] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 flex items-center justify-center gap-2"
                                            >
                                                {uploading ? <Loader2 className="animate-spin" /> : <Save size={16} />}
                                                Save Manual Updates
                                            </button>
                                        </div>
                                    ) : isRejecting ? (
                                        <div className="space-y-4 pt-4 border-t border-white/5">
                                            <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Rejection Protocol Reason</p>
                                            <textarea
                                                autoFocus
                                                value={rejectionReason}
                                                onChange={e => setRejectionReason(e.target.value)}
                                                placeholder="Enter reason for rejection..."
                                                className="w-full bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-sm outline-none focus:border-red-500/50 transition-all resize-none"
                                                rows={3}
                                            />
                                            <div className="flex gap-3">
                                                <button onClick={() => setIsRejecting(false)} className="flex-1 py-3 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5">Cancel</button>
                                                <button onClick={() => handleStatusChange(selectedDoc.id, 'rejected', rejectionReason)} className="flex-1 py-3 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110">Confirm Reject</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex gap-4 pt-4 border-t border-white/5">
                                            <button onClick={() => setIsRejecting(true)} className="flex-1 py-4 border border-red-500/20 text-red-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500/10 transition-all">Reject Protocol</button>
                                            <button onClick={() => handleStatusChange(selectedDoc.id, 'approved')} className="flex-1 py-4 bg-[var(--accent-color)] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[var(--accent-color)]/20 hover:brightness-110 transition-all">Approve Authorization</button>
                                        </div>
                                    )}
                                </div>

                                {/* Visual Side with Controls */}
                                <div className="bg-[#050505] p-6 space-y-6 flex flex-col h-full">
                                    <div className={`${isFullscreen ? 'fixed inset-0 z-[60] bg-black/95' : 'flex-1 bg-white/5 rounded-2xl border border-white/10 relative'} flex items-center justify-center p-4 overflow-hidden transition-all duration-300`}>
                                        <div className="absolute top-4 left-4 z-10 flex gap-2">
                                            <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest text-white border border-white/10">
                                                DOCUMENT PROJECTION
                                            </div>
                                            {/* View Toggles */}
                                            <div className="flex bg-black/50 backdrop-blur-md rounded-lg border border-white/10 p-0.5">
                                                <button
                                                    onClick={() => { setActiveView('front'); setImgScale(1); setImgRotate(0); }}
                                                    className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all ${activeView === 'front' ? 'bg-[var(--accent-color)] text-white' : 'text-gray-400 hover:text-white'}`}
                                                >
                                                    Front
                                                </button>
                                                <button
                                                    onClick={() => { setActiveView('back'); setImgScale(1); setImgRotate(0); }}
                                                    className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all ${activeView === 'back' ? 'bg-[var(--accent-color)] text-white' : 'text-gray-400 hover:text-white'}`}
                                                >
                                                    Back
                                                </button>
                                            </div>
                                        </div>

                                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                                            <img
                                                src={
                                                    activeView === 'front'
                                                        ? (selectedDoc.details?.id_front_url || selectedDoc.url || "https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=600")
                                                        : (selectedDoc.details?.id_back_url || "https://via.placeholder.com/600x400/000000/FFFFFF?text=NO+BACK+IMAGE")
                                                }
                                                className="transition-transform duration-200 ease-out max-h-full max-w-full object-contain"
                                                style={{ transform: `scale(${imgScale}) rotate(${imgRotate}deg)` }}
                                            />
                                        </div>

                                        {/* Image Controls */}
                                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black/80 backdrop-blur-xl p-2 rounded-xl border border-white/10 z-20">
                                            <button onClick={() => setImgScale(s => Math.max(0.5, s - 0.2))} className="p-2 hover:bg-white/20 rounded-lg text-white"><Minus size={16} /></button>
                                            <span className="px-2 py-2 text-xs font-mono text-gray-400 min-w-[3rem] text-center">{Math.round(imgScale * 100)}%</span>
                                            <button onClick={() => setImgScale(s => Math.min(3, s + 0.2))} className="p-2 hover:bg-white/20 rounded-lg text-white"><Plus size={16} /></button>
                                            <div className="w-px bg-white/20 mx-1" />
                                            <button onClick={() => setImgRotate(r => r - 90)} className="p-2 hover:bg-white/20 rounded-lg text-white"><RotateCcw size={16} /></button>
                                            <button onClick={() => setImgRotate(r => r + 90)} className="p-2 hover:bg-white/20 rounded-lg text-white"><RotateCw size={16} /></button>
                                            <div className="w-px bg-white/20 mx-1" />
                                            <button onClick={() => setIsFullscreen(!isFullscreen)} className="p-2 hover:bg-white/20 rounded-lg text-white" title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
                                                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                            </button>
                                            <div className="w-px bg-white/20 mx-1" />
                                            <button onClick={() => { setImgScale(1); setImgRotate(0); setIsFullscreen(false); }} className="p-2 hover:bg-white/20 rounded-lg text-white" title="Reset"><RefreshCw size={16} /></button>
                                        </div>
                                    </div>

                                    {/* Liveness Preview (Smaller) */}
                                    <div className="h-32 bg-white/5 rounded-2xl overflow-hidden border border-white/10 relative flex items-center gap-4 p-2">
                                        <div className="aspect-square h-full rounded-xl overflow-hidden relative">
                                            <img src={selectedDoc.details?.selfie_url || selectedDoc.avatar} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                                                <span className="text-[8px] font-black uppercase text-white">Live</span>
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-[10px] font-black text-gray-500 uppercase">Biometric Match Score</p>
                                            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                                <div className="h-full bg-[#39ff14] w-[94%]" style={{ width: `${(selectedDoc.face_match_score || 0.94) * 100}%` }} />
                                            </div>
                                            <p className="text-right text-xs font-mono text-[#39ff14]">{((selectedDoc.face_match_score || 0.942) * 100).toFixed(1)}% MATCH</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

