"use client";

import { useEffect, useState } from "react";
import { getTransactionById, Transaction } from "@/services/admin";
import { format, addDays } from "date-fns";
import { Loader2, ArrowLeft, Printer } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { numberToWords } from "@/utils/numberToWords";

export default function InvoicePrintPage() {
    const { id } = useParams();
    const router = useRouter();
    const [invoice, setInvoice] = useState<Transaction | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchInvoice() {
            if (!id) return;
            try {
                const data = await getTransactionById(id as string);
                setInvoice(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchInvoice();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#A855F7]" size={48} />
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white">
                <h1 className="text-2xl font-bold mb-4">Invoice Not Found</h1>
                <button onClick={() => router.back()} className="text-gray-400 hover:text-white underline">
                    Go Back
                </button>
            </div>
        );
    }

    const totalQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className="min-h-screen bg-[#1a1a1a] text-black font-sans p-4 md:p-8 print:p-0 print:bg-white flex flex-col items-center">

            {/* Print Controls */}
            <div className="fixed top-0 left-0 right-0 p-4 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/10 flex justify-between items-center z-50 print:hidden shadow-xl">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-400 hover:text-white font-bold transition-colors">
                        <ArrowLeft size={18} /> Back
                    </button>
                    <span className="text-gray-600">|</span>
                    <span className="text-white font-mono text-sm uppercase">Invoice #{invoice.id.slice(0, 8)}</span>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => window.print()}
                        className="bg-[#A855F7] text-white px-6 py-2 rounded-lg flex items-center gap-2 font-bold text-sm hover:bg-[#9333ea] transition-colors shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                    >
                        <Printer size={16} /> Print / Save PDF
                    </button>
                </div>
            </div>

            {/* A4 Sheet Container */}
            <div className="w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none print:w-full p-8 relative mt-16 print:mt-0 flex flex-col overflow-hidden">

                {/* Bill of Supply Label */}
                <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-bold uppercase text-black">
                        {(invoice.tax_amount ?? 0) > 0 ? 'TAX INVOICE' : 'BILL OF SUPPLY'}
                    </span>
                    <div className="border border-gray-400 px-4 py-1 text-[10px] font-bold text-gray-600 uppercase">
                        {(invoice.tax_amount ?? 0) > 0 ? 'Original for Recipient' : 'Bill of Supply'}
                    </div>
                    <div className="flex items-center gap-1 opacity-0">
                        {/* Branding placeholder removed */}
                    </div>
                </div>

                {/* Brand Header */}
                <div className="flex gap-6 items-start mb-8">
                    <div className="w-24 h-24 shrink-0">
                        <img
                            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/uploaded_media_1770118895068-VfD2K7i7r1lI5yXh7Xh5Xh7Xh5Xh7.png"
                            className="w-full h-full object-cover rounded-md"
                            alt="Logo"
                        />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-[#A855F7] leading-tight tracking-tight uppercase">Console Zone</h1>
                        <p className="text-[11px] font-bold text-black leading-relaxed max-w-lg mt-1">
                            27/43 4th Street, GangaiAmman Nagar Hasthinapuram, Chromepet, Chennai - 600064., Tamil Nadu,
                        </p>
                        <p className="text-[11px] font-bold text-black mt-1">
                            <span className="uppercase text-gray-500 mr-2">Mobile:</span> 8122841273
                        </p>
                        <p className="text-[11px] font-bold text-[#A855F7] mt-1">
                            <span className="uppercase text-gray-500 mr-2">GSTIN:</span> 33ALZPC6240G1Z5
                        </p>
                    </div>
                </div>

                {/* Gray Meta Bar */}
                <div className="bg-[#f3f4f6] grid grid-cols-3 border-y border-gray-200 mb-6 py-3 px-6">
                    <div>
                        <span className="text-[11px] font-bold">Invoice No.:</span>
                        <span className="text-[11px] font-bold ml-2">{invoice.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                    <div className="text-center">
                        <span className="text-[11px] font-bold">Invoice Date:</span>
                        <span className="text-[11px] font-bold ml-2">{format(new Date(invoice.date), 'dd/MM/yyyy')}</span>
                    </div>
                    <div className="text-right">
                        <span className="text-[11px] font-bold">Due Date:</span>
                        <span className="text-[11px] font-bold ml-2">{format(addDays(new Date(invoice.date), 7), 'dd/MM/yyyy')}</span>
                    </div>
                </div>

                {/* Bill To */}
                <div className="mb-8">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">BILL TO</p>
                    <p className="text-lg font-black uppercase text-black">{invoice.customerName}</p>
                    <p className="text-[11px] font-bold text-black mt-1">
                        <span className="text-gray-500 mr-2 uppercase">Mobile:</span> {invoice.customer_phone || 'N/A'}
                    </p>
                </div>

                {/* Items Table */}
                <div className="flex-1">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-y-2 border-[#A855F7]">
                                <th className="py-2 px-1 text-left text-[11px] font-black uppercase tracking-wider text-black w-2/3">ITEMS</th>
                                <th className="py-2 px-1 text-center text-[11px] font-black uppercase tracking-wider text-black">RENT</th>
                                <th className="py-2 px-1 text-center text-[11px] font-black uppercase tracking-wider text-black">QTY.</th>
                                <th className="py-2 px-1 text-right text-[11px] font-black uppercase tracking-wider text-black">RATE</th>
                                <th className="py-2 px-1 text-right text-[11px] font-black uppercase tracking-wider text-black">AMOUNT</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoice.items.map((item, i) => (
                                <tr key={i}>
                                    <td className="py-3 px-1">
                                        <p className="text-[11px] font-black text-black uppercase">{item.name}</p>
                                    </td>
                                    <td className="py-3 px-1 text-center font-bold text-[10px] text-black italic">
                                        {invoice.type === 'RENTAL' ? 'RENTAL DURATION / WARRANTY' : '8M SELLER WARRANTY'}
                                    </td>
                                    <td className="py-3 px-1 text-center font-bold text-[10px] text-black uppercase">{item.quantity} PCS</td>
                                    <td className="py-3 px-1 text-right font-bold text-[10px] text-black">{item.price.toLocaleString()}</td>
                                    <td className="py-3 px-1 text-right font-bold text-[10px] text-black">{(item.total || (item.price * item.quantity)).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-[#A855F7]">
                                <td colSpan={2} className="py-3 px-1 text-[11px] font-black uppercase">SUB TOTAL</td>
                                <td className="py-3 px-1 text-center font-black text-[11px]">{totalQty}</td>
                                <td className="py-3 px-1 text-right"></td>
                                <td className="py-3 px-1 text-right font-black text-[11px]">₹ {invoice.amount.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Footer Section */}
                <div className="mt-12 pt-6 border-t border-gray-100 grid grid-cols-2 gap-8">
                    {/* Terms */}
                    <div className="space-y-4">
                        <p className="text-[11px] font-black uppercase text-black border-b border-[#A855F7] pb-1 w-fit">TERMS AND CONDITIONS</p>
                        <div className="text-[10px] font-bold text-black leading-relaxed space-y-0.5">
                            <p>1. ID AND LOCAL ADDRESS PROOF - MANDATORY</p>
                            <p>2. RENTAL & DEPOSIT TO BE PAID FULLY WHILE HIRING.</p>
                            <p>3. SECURITY DEPOSIT (REFUNDED ON SYSTEM RETURN)=2,000</p>
                            <p>4. DON&#39;T REMOVE STICKER</p>
                            <p>5. ANY FISICAL DAMAGES OR ANY WATER DAMAGES, THE BUYER IS RESPONSIBLE FOR THAT DAMAGES</p>
                            <p>6. YOUR PERSONAL DETAILS AND PROOF ID IS SECURED FROM US</p>
                        </div>
                    </div>

                    {/* Totals Breakdown */}
                    <div className="flex flex-col items-end">
                        <div className="w-full space-y-4">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <span className="text-[11px] font-bold uppercase text-gray-500">Total Amount</span>
                                <span className="text-sm font-black text-black">₹ {invoice.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <span className="text-[11px] font-bold uppercase text-gray-500">Received Amount</span>
                                <span className="text-sm font-black text-black">₹ 0</span>
                            </div>
                            <div className="pt-2 text-right">
                                <p className="text-[10px] font-black uppercase text-gray-400 mb-1">Total Amount (in words)</p>
                                <p className="text-[11px] font-black text-black italic">{numberToWords(invoice.amount)}</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
