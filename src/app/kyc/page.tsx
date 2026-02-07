"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, User, MapPin, Phone, ShieldCheck, FileCheck, Scan, CheckCircle2, ChevronRight, AlertCircle, Fingerprint, Loader2, Calendar, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";

export default function KYCPage() {
    const [submitted, setSubmitted] = useState(false);
    const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
    const [rejectionReason, setRejectionReason] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    // Form states
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [phone2, setPhone2] = useState(""); // Dual Mobile
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [pincode, setPincode] = useState("");
    const [country, setCountry] = useState("India");

    const [isOtpVerified, setIsOtpVerified] = useState(false);
    const [showOtpInput, setShowOtpInput] = useState(false);

    const sendIdxOtp = () => {
        alert("OTP Sent: 1234");
        setShowOtpInput(true);
    }
    const verifyIdxOtp = () => {
        setIsOtpVerified(true);
        setShowOtpInput(false);
    }

    const [idNumber, setIdNumber] = useState("");
    const [dob, setDob] = useState("");
    const [docType, setDocType] = useState("Aadhaar Card");

    // Dual ID States
    const [docType2, setDocType2] = useState("PAN Card");
    const [idNumber2, setIdNumber2] = useState("");

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    // File states
    const [idFrontFile, setIdFrontFile] = useState<File | null>(null);
    const [idBackFile, setIdBackFile] = useState<File | null>(null);
    const [id2FrontFile, setId2FrontFile] = useState<File | null>(null); // Doc 2 Front
    const [id2BackFile, setId2BackFile] = useState<File | null>(null); // Doc 2 Back
    const [selfieFile, setSelfieFile] = useState<File | null>(null);
    const [selfieImage, setSelfieImage] = useState<string | null>(null); // For camera capture or file preview

    // Camera states
    const videoRef = useRef<HTMLVideoElement>(null);
    const [showCamera, setShowCamera] = useState(false);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    const checkExistingKYC = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setEmail(user.email || ""); // Auto-fill email
            const { data: existing } = await supabase.from('kyc').select('*').eq('user_id', user.id).single();
            if (existing) {
                setSubmitted(true);
                setStatus(existing.status);
                if (existing.status === 'rejected') {
                    setRejectionReason(existing.details?.rejection_reason || "Document clarity issue");
                }
            }
        }
    };

    useEffect(() => {
        checkExistingKYC();
    }, []);

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    // Camera Logic
    const startCamera = async () => {
        setShowCamera(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setCameraStream(stream);
        } catch (err) {
            console.error("Camera error:", err);
            alert("Unable to access camera. Please upload a selfie instead.");
            setShowCamera(false);
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setShowCamera(false);
    };

    const capturePhoto = () => {
        if (videoRef.current) {
            const canvas = document.createElement("canvas");
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0);
                const dataUrl = canvas.toDataURL("image/jpeg");
                setSelfieImage(dataUrl);
                // Convert to file mock for consistency if needed, but dataUrl is fine for preview
                // In real app, convert dataUrl to Blob -> File
                stopCamera();
            }
        }
    };

    const uploadFile = async (file: File, folder: string) => {
        const ext = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${ext}`;
        const filePath = `${folder}/${fileName}`;

        const supabase = createClient();
        const { data, error } = await supabase.storage
            .from('kyc-documents')
            .upload(filePath, file);

        if (error) throw error;

        // Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('kyc-documents')
            .getPublicUrl(filePath);

        return publicUrl;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Custom validation for step 1
        if (currentStep === 1) {
            if (phone === phone2) {
                alert("Primary and Secondary mobile numbers cannot be the same.");
                return;
            }
        }

        // Custom validation for step 2
        if (currentStep === 2) {
            if (!idFrontFile || !idBackFile || !id2FrontFile || !id2BackFile) {
                alert("Please attach both Front and Back sides for BOTH documents.");
                return;
            }
            if (docType === docType2) {
                alert("Please choose two different document types.");
                return;
            }
        }

        if (currentStep < 4) {
            nextStep();
            return;
        }

        if (!termsAccepted) {
            alert("Please accept the terms and conditions.");
            return;
        }

        setIsLoading(true);

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            alert("Please login first");
            setIsLoading(false);
            return;
        }

        try {
            let idFrontUrl = "";
            let idBackUrl = "";
            let id2FrontUrl = "";
            let id2BackUrl = "";
            let selfieUrl = "";

            // Upload Doc 1 Files
            if (idFrontFile) idFrontUrl = await uploadFile(idFrontFile, `${user.id}/id`);
            if (idBackFile) idBackUrl = await uploadFile(idBackFile, `${user.id}/id`);

            // Upload Doc 2 Files
            if (id2FrontFile) id2FrontUrl = await uploadFile(id2FrontFile, `${user.id}/id2`);
            if (id2BackFile) id2BackUrl = await uploadFile(id2BackFile, `${user.id}/id2`);

            // Handle Selfie Upload
            if (selfieFile) {
                selfieUrl = await uploadFile(selfieFile, `${user.id}/selfie`);
            } else if (selfieImage) {
                // Convert Data URL to File
                const res = await fetch(selfieImage);
                const blob = await res.blob();
                const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
                selfieUrl = await uploadFile(file, `${user.id}/selfie`);
            }

            const { error } = await supabase.from('kyc').insert([{
                user_id: user.id,
                user_name: name,
                document_type: docType,
                id_number: idNumber,
                dob: dob,
                status: "pending",
                avatar: user.user_metadata?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100",
                details: {
                    phone,
                    phone2, // Secondary Mobile
                    address,
                    city,
                    state,
                    pincode,
                    country,
                    id_front_url: idFrontUrl,
                    id_back_url: idBackUrl,
                    // Secondary ID Details
                    document_type_2: docType2,
                    id_number_2: idNumber2,
                    id_front_url_2: id2FrontUrl,
                    id_back_url_2: id2BackUrl,
                    selfie_url: selfieUrl,
                    rejection_reason: ""
                }
            }]);

            if (error) throw error;
            setSubmitted(true);
            setStatus('pending');
        } catch (err) {
            console.error(err);
            alert("Failed to submit verification. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (f: File | null) => void) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSelfieUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelfieFile(file);
            setSelfieImage(URL.createObjectURL(file));
        }
    };

    const detectLocation = () => {
        setIsLocating(true);
        if (!navigator.geolocation) {
            alert("Geolocation is not supported");
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await response.json();

                    if (data && data.address) {
                        setAddress(data.display_name || "");
                        setCity(data.address.city || data.address.town || data.address.village || "");
                        setState(data.address.state || "");
                        setPincode(data.address.postcode || "");
                    }
                } catch (error) {
                    console.error("Error fetching address:", error);
                } finally {
                    setIsLocating(false);
                }
            },
            () => {
                alert("Location access denied");
                setIsLocating(false);
            }
        );
    };

    const handleRetry = () => {
        setSubmitted(false);
        setStatus('pending');
        setCurrentStep(1);
        // Retain form data for editing
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(57,255,20,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(57,255,20,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`max-w-md w-full bg-[#0a0a0a] border rounded-2xl p-8 text-center relative z-10 ${status === 'rejected' ? 'border-red-500/30' : 'border-[#39ff14]/30 box-glow-green'}`}
                >
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 relative ${status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-[#39ff14]/10 text-[#39ff14]'}`}>
                        {status === 'pending' && (
                            <motion.div
                                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute inset-0 bg-current opacity-20 rounded-full"
                            />
                        )}
                        {status === 'rejected' ? <AlertCircle size={48} /> : <ShieldCheck size={48} />}
                    </div>

                    <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
                        {status === 'pending' ? 'VERIFICATION PENDING' : status === 'rejected' ? 'VERIFICATION FAILED' : 'IDENTITY VERIFIED'}
                    </h2>

                    <p className="text-gray-400 mb-8 lowercase font-mono text-sm tracking-tight">
                        {status === 'pending' && <>Your biometric data is under analysis. <br /> Estimated time: <span className="text-[#39ff14]">5-24 Hours</span>.</>}
                        {status === 'rejected' && <>Reason: <span className="text-red-500 font-bold">{rejectionReason}</span></>}
                        {status === 'approved' && <>Access Granted. Welcome to Console Zone.</>}
                    </p>

                    {status === 'rejected' ? (
                        <button onClick={handleRetry} className="w-full py-4 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2">
                            <RefreshCw size={18} /> RETRY VERIFICATION
                        </button>
                    ) : (
                        <button onClick={() => window.location.href = '/'} className="w-full py-4 bg-[#39ff14] text-black font-bold rounded-xl hover:bg-[#2ecc12] transition-all flex items-center justify-center gap-2">
                            RETURN TO HUB <ChevronRight size={18} />
                        </button>
                    )}
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#030303] flex flex-col lg:flex-row text-white pt-[60px] lg:pt-0 overflow-hidden font-sans">
            {/* LEFT COLUMN */}
            <div className="lg:w-5/12 relative hidden lg:flex flex-col justify-center p-12 overflow-hidden border-r border-white/5 bg-[#050505]">
                <div className="relative z-10">
                    <h1 className="text-6xl font-black mb-6 leading-tight italic">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 uppercase tracking-tighter">CITIZEN</span><br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A855F7] to-[#FFFFFF]">CLEARANCE</span>
                    </h1>

                    <div className="space-y-8 mt-12">
                        {[
                            { step: 1, label: "Personal Info", desc: "Identity vectors" },
                            { step: 2, label: "Doc Upload", desc: "Govt ID Proof" },
                            { step: 3, label: "Face Scan", desc: "Liveness Check" },
                            { step: 4, label: "Review", desc: "Final Submit" }
                        ].map((s) => (
                            <div key={s.step} className={`flex items-start gap-4 transition-all duration-500 ${currentStep >= s.step ? 'opacity-100' : 'opacity-30'}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black border-2 ${currentStep === s.step ? 'bg-[#A855F7] border-[#A855F7] text-white' : currentStep > s.step ? 'bg-[#39ff14] border-[#39ff14] text-black' : 'border-white/10 text-gray-600'}`}>
                                    {currentStep > s.step ? <CheckCircle2 size={20} /> : s.step}
                                </div>
                                <div>
                                    <h3 className="font-bold uppercase tracking-tight text-sm">{s.label}</h3>
                                    <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:w-7/12 relative h-full lg:h-screen lg:overflow-y-auto bg-[#030303]">
                <div className="min-h-full p-6 md:p-12 lg:p-24 max-w-2xl mx-auto flex flex-col justify-center">

                    <form onSubmit={handleSubmit} className="space-y-10">
                        <AnimatePresence mode="wait">
                            {currentStep === 1 && (
                                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <h2 className="text-3xl font-black uppercase italic tracking-tighter">Identity <span className="text-[#A855F7]">Matrix</span></h2>

                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <input required type="text" value={name} onChange={e => setName(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="Full Name (As per ID)" />
                                            <input required type="date" value={dob} onChange={e => setDob(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7] text-gray-400" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="relative">
                                                <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} disabled={isOtpVerified} className={`w-full bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7] ${isOtpVerified ? 'text-green-500 border-green-500/50' : ''}`} placeholder="Primary Mobile" />
                                                {phone.length > 9 && !isOtpVerified && !showOtpInput && (
                                                    <button type="button" onClick={sendIdxOtp} className="absolute right-2 top-2 bottom-2 px-3 bg-[#A855F7] text-white text-[10px] font-black uppercase rounded-lg">Verify</button>
                                                )}
                                                {isOtpVerified && <CheckCircle2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" />}
                                            </div>
                                            <input required type="tel" value={phone2} onChange={e => setPhone2(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="Secondary Mobile" />
                                        </div>
                                        <div className="grid grid-cols-1">
                                            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="Email Address" />
                                        </div>

                                        {showOtpInput && (
                                            <div className="flex gap-2 animate-in fade-in slide-in-from-top-2">
                                                <input type="text" placeholder="Enter OTP (1234)" className="flex-1 bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7] tracking-widest text-center" />
                                                <button type="button" onClick={verifyIdxOtp} className="px-6 bg-[#A855F7] text-white font-black uppercase rounded-xl">Confirm</button>
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-black uppercase text-gray-500">Residential Address</label>
                                                <button type="button" onClick={detectLocation} className="text-[10px] font-black text-[#A855F7] flex items-center gap-1">{isLocating ? <Loader2 size={10} className="animate-spin" /> : <MapPin size={10} />} Auto-Fill</button>
                                            </div>
                                            <textarea required rows={2} value={address} onChange={e => setAddress(e.target.value)} className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="House No, Street, Area" />
                                            <div className="grid grid-cols-2 gap-4">
                                                <input required type="text" value={city} onChange={e => setCity(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="City" />
                                                <input required type="text" value={state} onChange={e => setState(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="State" />
                                                <input required type="text" value={pincode} onChange={e => setPincode(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="Pincode" />
                                                <input required type="text" value={country} onChange={e => setCountry(e.target.value)} className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4 outline-none focus:border-[#A855F7]" placeholder="Country" />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 2 && (
                                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                                    <h2 className="text-3xl font-black uppercase italic tracking-tighter">Identity <span className="text-[#A855F7]">Proofs</span></h2>
                                    <p className="text-gray-500 text-xs uppercase tracking-widest -mt-4">Two distinct documents required</p>

                                    {/* DOCUMENT 1 */}
                                    <div className="space-y-4 p-4 border border-white/5 rounded-2xl bg-white/5">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-bold text-[#A855F7] uppercase tracking-wider text-sm">Primary Document</h3>
                                            <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-gray-400">DOC 01</span>
                                        </div>
                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                                            {['Aadhaar Card', 'PAN Card', 'Passport', 'Driving License'].map(type => (
                                                <button key={`doc1-${type}`} type="button" onClick={() => setDocType(type)} className={`px-4 py-2 whitespace-nowrap rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${docType === type ? 'bg-[#A855F7] border-[#A855F7] text-white' : docType2 === type ? 'opacity-30 cursor-not-allowed border-white/10 text-gray-500' : 'bg-[#0A0A0A] border-white/10 text-gray-500'}`} disabled={docType2 === type}>
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                        <input required type="text" value={idNumber} onChange={e => setIdNumber(e.target.value)} className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl p-3 outline-none focus:border-[#A855F7] text-sm" placeholder={`${docType} Number`} />

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className={`border-2 border-dashed rounded-xl p-4 text-center ${idFrontFile ? 'border-[#39ff14] bg-[#39ff14]/5' : 'border-white/10'}`}>
                                                <input type="file" className="hidden" id="front-id" onChange={e => handleFileChange(e, setIdFrontFile)} />
                                                <label htmlFor="front-id" className="cursor-pointer block">
                                                    {idFrontFile ? <CheckCircle2 className="mx-auto text-[#39ff14] mb-2" size={20} /> : <FileCheck className="mx-auto text-gray-600 mb-2" size={20} />}
                                                    <p className="text-[10px] font-black uppercase">{idFrontFile ? 'Loaded' : 'Front'}</p>
                                                </label>
                                            </div>
                                            <div className={`border-2 border-dashed rounded-xl p-4 text-center ${idBackFile ? 'border-[#39ff14] bg-[#39ff14]/5' : 'border-white/10'}`}>
                                                <input type="file" className="hidden" id="back-id" onChange={e => handleFileChange(e, setIdBackFile)} />
                                                <label htmlFor="back-id" className="cursor-pointer block">
                                                    {idBackFile ? <CheckCircle2 className="mx-auto text-[#39ff14] mb-2" size={20} /> : <FileCheck className="mx-auto text-gray-600 mb-2" size={20} />}
                                                    <p className="text-[10px] font-black uppercase">{idBackFile ? 'Loaded' : 'Back'}</p>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* DOCUMENT 2 */}
                                    <div className="space-y-4 p-4 border border-white/5 rounded-2xl bg-white/5">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-bold text-[#A855F7] uppercase tracking-wider text-sm">Secondary Document</h3>
                                            <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-gray-400">DOC 02</span>
                                        </div>
                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                                            {['Aadhaar Card', 'PAN Card', 'Passport', 'Driving License'].map(type => (
                                                <button key={`doc2-${type}`} type="button" onClick={() => setDocType2(type)} className={`px-4 py-2 whitespace-nowrap rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${docType2 === type ? 'bg-[#A855F7] border-[#A855F7] text-white' : docType === type ? 'opacity-30 cursor-not-allowed border-white/10 text-gray-500' : 'bg-[#0A0A0A] border-white/10 text-gray-500'}`} disabled={docType === type}>
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                        <input required type="text" value={idNumber2} onChange={e => setIdNumber2(e.target.value)} className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl p-3 outline-none focus:border-[#A855F7] text-sm" placeholder={`${docType2} Number`} />

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className={`border-2 border-dashed rounded-xl p-4 text-center ${id2FrontFile ? 'border-[#39ff14] bg-[#39ff14]/5' : 'border-white/10'}`}>
                                                <input type="file" className="hidden" id="front-id-2" onChange={e => handleFileChange(e, setId2FrontFile)} />
                                                <label htmlFor="front-id-2" className="cursor-pointer block">
                                                    {id2FrontFile ? <CheckCircle2 className="mx-auto text-[#39ff14] mb-2" size={20} /> : <FileCheck className="mx-auto text-gray-600 mb-2" size={20} />}
                                                    <p className="text-[10px] font-black uppercase">{id2FrontFile ? 'Loaded' : 'Front'}</p>
                                                </label>
                                            </div>
                                            <div className={`border-2 border-dashed rounded-xl p-4 text-center ${id2BackFile ? 'border-[#39ff14] bg-[#39ff14]/5' : 'border-white/10'}`}>
                                                <input type="file" className="hidden" id="back-id-2" onChange={e => handleFileChange(e, setId2BackFile)} />
                                                <label htmlFor="back-id-2" className="cursor-pointer block">
                                                    {id2BackFile ? <CheckCircle2 className="mx-auto text-[#39ff14] mb-2" size={20} /> : <FileCheck className="mx-auto text-gray-600 mb-2" size={20} />}
                                                    <p className="text-[10px] font-black uppercase">{id2BackFile ? 'Loaded' : 'Back'}</p>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-[10px] text-gray-500 text-center">Ensure all 4 images are clear. <br /> Max 5MB per file.</p>
                                </motion.div>
                            )}

                            {currentStep === 3 && (
                                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <h2 className="text-3xl font-black uppercase italic tracking-tighter">Live <span className="text-[#A855F7]">Verification</span></h2>

                                    <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden relative aspect-video flex items-center justify-center">
                                        {selfieImage ? (
                                            <img src={selfieImage} className="w-full h-full object-cover" />
                                        ) : showCamera ? (
                                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform scale-x-[-1]" /> // Mirror effect
                                        ) : (
                                            <div className="text-center">
                                                <Scan size={48} className="mx-auto text-gray-600 mb-4" />
                                                <p className="text-gray-500 text-sm">Face Verification Required</p>
                                            </div>
                                        )}

                                        {/* Overlay Frame */}
                                        {showCamera && !selfieImage && (
                                            <div className="absolute inset-0 border-[4px] border-[#A855F7]/30 rounded-full m-12 pointer-events-none" />
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {!showCamera && !selfieImage && (
                                            <>
                                                <button type="button" onClick={startCamera} className="py-4 bg-[#A855F7] text-white font-black uppercase text-xs rounded-xl hover:brightness-110">Open Camera</button>
                                                <label className="py-4 border border-white/10 text-gray-400 font-black uppercase text-xs rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/5">
                                                    Upload File
                                                    <input type="file" accept="image/*" className="hidden" onChange={handleSelfieUpload} />
                                                </label>
                                            </>
                                        )}

                                        {showCamera && (
                                            <>
                                                <button type="button" onClick={stopCamera} className="py-4 border border-red-500/20 text-red-500 font-black uppercase text-xs rounded-xl">Cancel</button>
                                                <button type="button" onClick={capturePhoto} className="py-4 bg-[#39ff14] text-black font-black uppercase text-xs rounded-xl hover:brightness-110">Capture</button>
                                            </>
                                        )}

                                        {selfieImage && (
                                            <button type="button" onClick={() => { setSelfieImage(null); setSelfieFile(null); }} className="col-span-2 py-4 border border-white/10 text-white font-black uppercase text-xs rounded-xl hover:bg-white/5">Retake Photo</button>
                                        )}
                                    </div>
                                    <ul className="text-[10px] text-gray-500 list-disc pl-4 space-y-1">
                                        <li>Ensure good lighting</li>
                                        <li>No glasses or masks</li>
                                        <li>Look straight at the camera</li>
                                    </ul>
                                </motion.div>
                            )}

                            {currentStep === 4 && (
                                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <h2 className="text-3xl font-black uppercase italic tracking-tighter">Final <span className="text-[#A855F7]">Review</span></h2>

                                    <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 text-sm space-y-4">
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-gray-500">Name</span>
                                            <span className="font-bold">{name}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-gray-500">Mobiles</span>
                                            <div className="text-right">
                                                <p className="font-bold">{phone}</p>
                                                <p className="text-xs text-gray-400">{phone2}</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-gray-500">ID Types</span>
                                            <div className="text-right">
                                                <p className="font-bold">{docType}</p>
                                                <p className="text-xs text-gray-400">{docType2}</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span className="text-gray-500">Address</span>
                                            <span className="font-bold text-right w-1/2 truncate">{address}, {city}</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-2">
                                            <span className="text-gray-500">Selfie</span>
                                            {selfieImage && <img src={selfieImage} className="w-10 h-10 rounded-full object-cover border border-white/20" />}
                                        </div>
                                    </div>

                                    <label className="flex items-start gap-3 cursor-pointer group p-4 border border-white/5 rounded-xl hover:bg-white/5 transition-all">
                                        <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-1 accent-[#A855F7]" />
                                        <span className="text-[10px] text-gray-500 uppercase font-bold leading-relaxed group-hover:text-gray-300">
                                            I confirm the information is accurate and give consent for identity verification processing.
                                        </span>
                                    </label>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex gap-4 pt-4">
                            {currentStep > 1 && (
                                <button type="button" onClick={prevStep} className="px-8 py-4 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/5">
                                    Back
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 py-4 bg-[#A855F7] text-white font-black text-sm rounded-xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg shadow-[#A855F7]/20"
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : currentStep === 4 ? "Submit Application" : "Next Step"}
                                <ChevronRight size={16} className={currentStep === 4 ? 'hidden' : ''} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
