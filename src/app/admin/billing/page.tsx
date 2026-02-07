"use client";

import { useEffect, useState } from "react";
import {
    DollarSign,
    Calendar,
    TrendingUp,
    Search,
    Download,
    Filter,
    Printer,
    FileText,
    ChevronRight,
    ArrowUpRight,
    ArrowDownRight,
    CreditCard,
    Zap,
    Banknote
} from "lucide-react";
import { getSales, getDailyRevenue, getMonthlyRevenue } from "@/services/sales";
import { SaleRecord } from "@/types";
import { format } from "date-fns";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BillingDashboard() {
    const [sales, setSales] = useState<SaleRecord[]>([]);
    const [dailyRevenue, setDailyRevenue] = useState(0);
    const [monthlyRevenue, setMonthlyRevenue] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterMethod, setFilterMethod] = useState<string>("All");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [salesData, daily, monthly] = await Promise.all([
                getSales(),
                getDailyRevenue(),
                getMonthlyRevenue()
            ]);
            setSales(salesData);
            setDailyRevenue(daily);
            setMonthlyRevenue(monthly);
        } catch (error) {
            console.error("Failed to load billing data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        const headers = ["ID", "Customer", "Phone", "Date", "Items", "Method", "Subtotal", "Tax", "Total"];
        const rows = filteredSales.map(sale => [
            sale.id,
            sale.customer_name || "Walk-in",
            sale.customer_phone || "N/A",
            format(new Date(sale.date), 'yyyy-MM-dd HH:mm'),
            sale.items.map(i => i.product_name).join("; "),
            sale.payment_method,
            sale.subtotal || 0,
            sale.tax_amount || 0,
            sale.total_amount
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `billing_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrint = () => {
        window.print();
    };

    const filteredSales = sales.filter(sale => {
        const matchesSearch =
            sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (sale.customer_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            sale.items.some(item => item.product_name.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesMethod = filterMethod === "All" || sale.payment_method === filterMethod.toLowerCase();

        return matchesSearch && matchesMethod;
    });

    const stats = [
        {
            title: "Total Revenue",
            value: `₹${monthlyRevenue.toLocaleString()}`,
            change: "+12.5%",
            trend: "up",
            icon: DollarSign,
            color: "text-[var(--accent-color)]",
            bg: "bg-[var(--accent-color)]/10"
        },
        {
            title: "Today's Sales",
            value: `₹${dailyRevenue.toLocaleString()}`,
            change: "+8.2%",
            trend: "up",
            icon: TrendingUp,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            title: "Transactions",
            value: sales.length.toString(),
            change: "+5",
            trend: "neutral",
            icon: FileText,
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20 print:p-0">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                <div className="relative">
                    <h1 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-color)] to-white uppercase">
                        Billing <span className="text-white/20">Control</span>
                    </h1>
                    <p className="text-gray-500 font-mono text-[10px] uppercase tracking-widest mt-1">Financial Operations & Settlement Protocol</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleExport}
                        className="bg-white/5 border border-white/10 hover:border-[var(--accent-color)]/50 hover:bg-white/10 px-6 py-3 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-all"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                    <button
                        onClick={handlePrint}
                        className="bg-[var(--accent-color)] text-white px-6 py-3 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:brightness-110 shadow-lg shadow-[var(--accent-color)]/20 active:scale-95"
                    >
                        <Printer size={16} /> Print Records
                    </button>
                </div>
            </div>

            {/* Print Header (Visible only when printing) */}
            <div className="hidden print:block border-b-2 border-black pb-4 mb-4">
                <h1 className="text-2xl font-bold uppercase">Billing Control Report</h1>
                <p className="text-sm">Generated on: {format(new Date(), 'PPP')}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
                {stats.map((stat, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i}
                        className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 relative overflow-hidden group hover:border-[var(--accent-color)]/30 transition-all shadow-xl"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-color)]/[0.03] rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} shadow-lg shadow-black/20`}>
                                <stat.icon size={24} />
                            </div>
                            <span className={`flex items-center gap-1 text-[10px] font-black uppercase px-3 py-1 rounded-full ${stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10' : 'bg-gray-500/10 text-gray-500 border border-gray-500/10'
                                }`}>
                                {stat.trend === 'up' ? <ArrowUpRight size={12} /> : null}
                                {stat.change}
                            </span>
                        </div>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.title}</p>
                        <h2 className="text-4xl font-black text-white mt-2 italic tracking-tighter">{stat.value}</h2>
                    </motion.div>
                ))}
            </div>

            {/* Main Content */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl print:border-none print:shadow-none">
                {/* Filters */}
                <div className="p-8 border-b border-white/10 bg-white/[0.01] flex flex-col lg:flex-row justify-between gap-6 print:hidden">
                    <div className="flex items-center gap-6 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                            <input
                                type="text"
                                placeholder="Search manifests by ID, Customer..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-600 focus:border-[var(--accent-color)] outline-none transition-all text-xs font-bold uppercase tracking-widest"
                            />
                        </div>
                        <div className="flex gap-1 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                            {['All', 'Cash', 'Card', 'UPI'].map(method => (
                                <button
                                    key={method}
                                    onClick={() => setFilterMethod(method)}
                                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterMethod === method ? 'bg-[var(--accent-color)] text-white shadow-xl shadow-[var(--accent-color)]/20' : 'text-gray-500 hover:text-white'
                                        }`}
                                >
                                    {method}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <select className="bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400 outline-none focus:border-[var(--accent-color)] transition-all cursor-pointer">
                            <option>Last 30 Days</option>
                            <option>Last 7 Days</option>
                            <option>Today</option>
                            <option>Custom Range</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/[0.03] border-b border-white/5 text-gray-400 text-[10px] uppercase font-black tracking-[0.2em] print:text-black">
                                <th className="px-8 py-6">Manifest ID</th>
                                <th className="px-8 py-6">Authorized Entities</th>
                                <th className="px-8 py-6">Credit Allocation</th>
                                <th className="px-8 py-6">Settlement</th>
                                <th className="px-8 py-6 text-right print:hidden">Protocol</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 print:divide-black/10">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-[var(--accent-color)]/10 border-t-[var(--accent-color)] rounded-full animate-spin"></div>
                                            <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Syncing Settlement Data...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center text-gray-600 font-black uppercase tracking-widest text-[10px]">
                                        Empty sector: No matching transactions found.
                                    </td>
                                </tr>
                            ) : filteredSales.map((sale) => (
                                <tr key={sale.id} className="hover:bg-white/[0.02] transition-colors group print:text-black">
                                    <td className="px-8 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-white font-black text-sm mb-1 group-hover:text-[var(--accent-color)] transition-colors cursor-pointer tracking-tighter print:text-black">
                                                #{sale.id.slice(0, 12).toUpperCase()}
                                            </span>
                                            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                                                <Calendar size={12} />
                                                <span>{format(new Date(sale.date), 'dd.MM.yyyy • HH:mm')}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-white font-black uppercase tracking-tight text-sm print:text-black">{sale.customer_name || 'Walk-in Subject'}</span>
                                            <span className="text-[10px] text-gray-500 font-mono mt-1 opacity-60">{sale.customer_phone || 'Direct Trace'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-8">
                                        <div className="flex flex-col space-y-1">
                                            <div className="flex justify-between w-40">
                                                <span className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Base</span>
                                                <span className="text-xs font-bold text-white print:text-black">₹{(sale.subtotal || sale.total_amount - (sale.tax_amount || 0)).toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between w-40">
                                                <span className="text-[9px] text-red-500/70 uppercase font-black tracking-widest">GST (18%)</span>
                                                <span className="text-xs font-bold text-red-500/70">₹{(sale.tax_amount || 0).toLocaleString()}</span>
                                            </div>
                                            <div className="border-t border-white/10 mt-2 pt-2 w-40 flex justify-between">
                                                <span className="text-[9px] text-gray-400 uppercase font-black tracking-[0.2em]">Total</span>
                                                <span className="text-sm font-black text-[var(--accent-color)]">₹{sale.total_amount.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-8">
                                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border ${sale.payment_method === 'cash' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' :
                                            sale.payment_method === 'card' ? 'bg-blue-500/5 border-blue-500/20 text-blue-500' :
                                                'bg-purple-500/5 border-purple-500/20 text-purple-500'
                                            } print:bg-transparent print:border-none`}>
                                            {sale.payment_method === 'cash' ? <Banknote size={14} /> :
                                                sale.payment_method === 'card' ? <CreditCard size={14} /> :
                                                    <Zap size={14} />}
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{sale.payment_method}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-8 text-right print:hidden">
                                        <div className="flex justify-end gap-3">
                                            <Link
                                                href={`/admin/invoices/${sale.id}`}
                                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-all shadow-xl"
                                            >
                                                <FileText size={18} />
                                            </Link>
                                            <Link
                                                href={`/admin/invoices/${sale.id}`}
                                                className="p-3 bg-[var(--accent-color)]/5 hover:bg-[var(--accent-color)] border border-[var(--accent-color)]/20 rounded-xl text-[var(--accent-color)] hover:text-white transition-all shadow-xl active:scale-95"
                                            >
                                                <Printer size={18} />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-8 border-t border-white/10 bg-white/[0.01] flex justify-between items-center text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] print:hidden">
                    <span>Protocol Registry: {filteredSales.length} Entries</span>
                    <div className="flex gap-3">
                        <button className="px-6 py-2 border border-white/10 rounded-xl hover:bg-white/5 transition-colors disabled:opacity-20 cursor-not-allowed">Sector Prev</button>
                        <button className="px-6 py-2 border border-white/10 rounded-xl hover:bg-white/5 transition-colors disabled:opacity-20 cursor-not-allowed">Sector Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
