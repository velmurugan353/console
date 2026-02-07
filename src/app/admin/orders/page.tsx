"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, Filter, ShoppingBag, CreditCard, Calendar, ChevronRight, CheckCircle2, XCircle, Clock } from "lucide-react";
import { getAllTransactions } from "@/services/admin";
import { format } from "date-fns";
import Link from "next/link";

// We'll reuse the Transaction interface effectively from the service, or just keys
interface Order {
    id: string;
    type: 'RENTAL' | 'SALE' | 'POS_SALE';
    customerName: string;
    customerEmail: string;
    amount: number;
    date: string;
    status: string;
    items: any[];
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState('ALL');

    const fetchOrders = async () => {
        setLoading(true);
        try {
            // Reusing getAdminStats or just fetching orders directly?
            // services/admin.ts has getAllTransactions which merges Rentals and Orders.
            // Let's use that for a unified view, or we can fetch just orders.
            // For "Orders" page, usually people expect Sales.
            // Let's use getAllTransactions but filter for SALE types?
            // Actually, getAllTransactions is perfect for a "Transactions" or "Orders" ledger.
            const data = await getAllTransactions();
            const salesOnly = data.filter(d => d.type === 'SALE' || d.type === 'POS_SALE');
            setOrders(salesOnly);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'ALL' || order.status.toUpperCase() === activeTab;
        return matchesSearch && matchesTab;
    });

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-[#050505] text-white">

            {/* Header */}
            <header className="z-30 bg-[#0a0a0a] border-b border-white/10 shadow-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-xl font-black text-white uppercase tracking-tighter leading-none mb-1">
                            Sales <span className="text-[#06B6D4]">Ledger</span>
                        </h1>
                        <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                            Global Transaction Registry
                        </p>
                    </div>
                    {/* View Switcher could go here */}
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                        {['ALL', 'PAID', 'PENDING', 'FAILED'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border ${activeTab === tab
                                    ? 'bg-[#06B6D4] border-[#06B6D4] text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                                    : 'bg-black border-white/10 text-gray-500 hover:text-white hover:border-white/20'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                        <input
                            placeholder="Search Order ID / Customer..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-[#06B6D4] transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 overflow-y-auto p-6 relative">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="animate-spin text-[#06B6D4]" size={32} />
                    </div>
                ) : (
                    <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in duration-500">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#0f0f0f] text-[9px] font-bold text-gray-500 uppercase tracking-widest border-b border-white/5">
                                    <tr>
                                        <th className="p-5 pl-8">Order ID</th>
                                        <th className="p-5">Customer</th>
                                        <th className="p-5">Items</th>
                                        <th className="p-5">Date</th>
                                        <th className="p-5">Status</th>
                                        <th className="p-5 text-right pr-8">Total</th>
                                        <th className="p-5"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredOrders.map(order => (
                                        <tr key={order.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="p-5 pl-8 font-mono text-xs text-[#06B6D4]">{order.id}</td>
                                            <td className="p-5">
                                                <div className="font-bold text-sm text-white">{order.customerName}</div>
                                                <div className="text-[10px] text-gray-500">{order.customerEmail}</div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col gap-1">
                                                    {order.items.slice(0, 2).map((item, i) => (
                                                        <div key={i} className="text-xs text-gray-300 flex justify-between gap-4">
                                                            <span>{item.name}</span>
                                                            <span className="text-gray-600">x{item.quantity}</span>
                                                        </div>
                                                    ))}
                                                    {order.items.length > 2 && <span className="text-[9px] text-gray-500 italic">+{order.items.length - 2} more...</span>}
                                                </div>
                                            </td>
                                            <td className="p-5 text-xs text-gray-400">
                                                {format(new Date(order.date), 'MMM dd, yyyy')}
                                                <div className="text-[9px] text-gray-600">{format(new Date(order.date), 'HH:mm')}</div>
                                            </td>
                                            <td className="p-5">
                                                <span className={`text-[8px] font-black px-2 py-1 rounded-full uppercase tracking-widest border ${order.status === 'paid' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                    order.status === 'pending' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                        'bg-red-500/10 text-red-500 border-red-500/20'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="p-5 text-right pr-8">
                                                <span className="font-mono font-bold text-white text-sm">₹{order.amount.toLocaleString()}</span>
                                            </td>
                                            <td className="p-5 text-gray-500 hover:text-white cursor-pointer">
                                                <ChevronRight size={16} />
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredOrders.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="p-12 text-center text-gray-500 uppercase tracking-widest text-xs">
                                                No orders found matching criteria
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
