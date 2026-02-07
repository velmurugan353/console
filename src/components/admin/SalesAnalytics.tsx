"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Award, DollarSign, RefreshCw, ChevronUp, Package } from "lucide-react";
import { getDailyRevenue, getTopSellingProducts } from "@/services/sales";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/utils/format";

export function SalesAnalytics() {
    const [revenue, setRevenue] = useState(0);
    const [topItems, setTopItems] = useState<{ id: string, name: string, count: number, revenue: number }[]>([]);
    const [loading, setLoading] = useState(true);

    const loadStats = async () => {
        setLoading(true);
        try {
            const [rev, top] = await Promise.all([
                getDailyRevenue(),
                getTopSellingProducts(3)
            ]);
            setRevenue(rev);
            setTopItems(top);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStats();
        const interval = setInterval(loadStats, 60000); // Refresh every minute
        return () => clearInterval(interval);
    }, []);

    // Listen for custom "sale-completed" event to refresh instantly
    useEffect(() => {
        const handleRefresh = () => loadStats();
        window.addEventListener('sale-completed', handleRefresh);
        return () => window.removeEventListener('sale-completed', handleRefresh);
    }, []);

    return (
        <div className="space-y-4">
            {/* Revenue Widget */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <DollarSign size={48} className="text-[#06B6D4]" />
                </div>

                <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-[#06B6D4] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Live Revenue</span>
                </div>

                <div className="flex items-baseline gap-2">
                    <motion.h2
                        key={revenue}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-3xl font-black text-white"
                    >
                        {formatCurrency(revenue)}
                    </motion.h2>
                    <div className="flex items-center text-emerald-500 text-[10px] font-bold">
                        <ChevronUp size={12} />
                        <span>TODAY</span>
                    </div>
                </div>

                <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "65%" }}
                        className="h-full bg-gradient-to-r from-[#06B6D4] to-[#8B5CF6]"
                    />
                </div>
            </div>

            {/* Top Items Widget */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Award size={14} className="text-[#8B5CF6]" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Top Sellers</span>
                    </div>
                    {loading && <RefreshCw size={10} className="text-gray-500 animate-spin" />}
                </div>

                <div className="p-2">
                    {topItems.length === 0 ? (
                        <div className="p-8 text-center">
                            <Package size={24} className="text-gray-700 mx-auto mb-2" />
                            <p className="text-[10px] text-gray-600 font-bold uppercase">No data yet</p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {topItems.map((item, idx) => (
                                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${idx === 0 ? 'bg-[#06B6D4]/20 text-[#06B6D4]' :
                                            idx === 1 ? 'bg-[#8B5CF6]/20 text-[#8B5CF6]' :
                                                'bg-white/5 text-gray-400'
                                        }`}>
                                        #{idx + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-white truncate">{item.name}</p>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-tighter">{item.count} Units Sold</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-mono font-bold text-white">{formatCurrency(item.revenue)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button className="w-full py-3 border-t border-white/5 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white hover:bg-white/5 transition-all">
                    View Full Analytics
                </button>
            </div>
        </div>
    );
}
