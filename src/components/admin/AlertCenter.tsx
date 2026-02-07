"use client";

import { useEffect, useState } from "react";
import { Bell, Package, AlertTriangle, Plus, CheckCircle, ExternalLink, RefreshCw } from "lucide-react";
import { StockService } from "@/services/stock";
import { getProducts, updateProductStock, Product } from "@/services/products";
import { motion, AnimatePresence } from "framer-motion";

interface AlertItem {
    id: string;
    name: string;
    type: 'rental' | 'retail';
    category: string;
    current: number;
    warning: number;
    image?: string;
}

export function AlertCenter() {
    const rentalStock = StockService.useStock();
    const [retailProducts, setRetailProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    const loadRetail = async () => {
        try {
            const products = await getProducts();
            setRetailProducts(products);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setMounted(true);
        console.log("AlertCenter: Mounted");
        loadRetail();
    }, []);

    useEffect(() => {
        if (!mounted) return;
        // Polling for updates every 30 seconds
        const interval = setInterval(loadRetail, 30000);
        return () => clearInterval(interval);
    }, [mounted]);

    if (!mounted) {
        return (
            <div className="relative p-2 text-gray-400">
                <Bell size={20} />
            </div>
        );
    }

    const alerts: AlertItem[] = [
        ...rentalStock
            .filter(item => (item.total - item.rented) <= (item.lowStockAlert ? 2 : 0))
            .map(item => ({
                id: item.id,
                name: item.name,
                type: 'rental' as const,
                category: item.category,
                current: item.total - item.rented,
                warning: 2,
                image: item.image
            })),
        ...retailProducts
            .filter((p: Product) => (p.stock || 0) <= (p.stock_warning_level || 5))
            .map((p: Product) => ({
                id: p.id,
                name: p.name,
                type: 'retail' as const,
                category: p.category,
                current: p.stock || 0,
                warning: p.stock_warning_level || 5,
                image: p.images?.[0] || p.image
            })),
        {
            id: 'mock-kyc',
            name: 'New KYC Request',
            type: 'rental',
            category: 'System',
            current: 0,
            warning: 1,
            image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100'
        } as any
    ];

    const criticalCount = alerts.length;

    const handleReplenish = async (item: AlertItem) => {
        try {
            if (item.type === 'retail') {
                const newStock = item.current + 10;
                await updateProductStock(item.id, newStock);
                loadRetail();
            } else {
                const existing = rentalStock.find(s => s.id === item.id);
                if (existing) {
                    StockService.updateLimit(item.id, existing.total + 5);
                }
            }
        } catch (error) {
            console.error("Replenishment failed:", error);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5"
            >
                <Bell size={20} />
                {criticalCount > 0 && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#0a0a0a] animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-96 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                        >
                            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Inventory Monitor</h4>
                                    <p className="text-[8px] text-gray-500 font-bold">LIVE STATUS • SYSTEM_V4.0</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {loading && <RefreshCw size={12} className="text-[#8B5CF6] animate-spin" />}
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${criticalCount > 0 ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                        {criticalCount} ALERTS
                                    </span>
                                </div>
                            </div>

                            <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
                                {alerts.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <CheckCircle size={32} className="text-emerald-500 mx-auto mb-3 opacity-20" />
                                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">All Systems Nominal</p>
                                        <p className="text-[10px] text-gray-600 mt-1 uppercase">Infrastructure integrity 100%</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-white/5">
                                        {alerts.map((item) => (
                                            <div key={`${item.type}-${item.id}`} className="p-4 hover:bg-white/5 transition-colors group">
                                                <div className="flex gap-4">
                                                    <div className="w-10 h-10 bg-white/5 rounded-lg border border-white/10 overflow-hidden shrink-0">
                                                        <img src={item.image} className="w-full h-full object-cover opacity-60" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <h5 className="text-xs font-bold text-white truncate">{item.name}</h5>
                                                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${item.type === 'retail' ? 'bg-[#06B6D4]/10 text-[#06B6D4]' : 'bg-[#8B5CF6]/10 text-[#8B5CF6]'}`}>
                                                                {item.type}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                                                                <div
                                                                    className={`h-full transition-all duration-500 ${item.current === 0 ? 'bg-red-600' : 'bg-amber-500'}`}
                                                                    style={{ width: `${Math.max(5, (item.current / item.warning) * 100)}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-[10px] font-mono font-bold text-red-500">
                                                                {item.current}/{item.warning}
                                                            </span>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleReplenish(item)}
                                                                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md py-1.5 text-[9px] font-black uppercase text-gray-400 hover:text-white transition-all flex items-center justify-center gap-1"
                                                            >
                                                                <Plus size={10} /> Restock
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="p-3 bg-white/5 border-t border-white/10">
                                <button className="w-full py-2 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
                                    Inventory Intelligence Report
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
