"use client";

import { useState, useEffect } from "react";
import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    Product,
    ProductCategory,
    ProductType
} from "@/services/products";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Save,
    X,
    Package,
    DollarSign,
    Image as ImageIcon,
    Tag,
    Filter,
    Gamepad2,
    ShoppingBag,
    RefreshCw
} from "lucide-react";
import Link from 'next/link';

export default function MasterInventoryPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<'ALL' | ProductType>('ALL');

    const [isEditing, setIsEditing] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});
    const [isSaving, setIsSaving] = useState(false);

    const loadProducts = async () => {
        setIsLoading(true);
        try {
            const data = await getProducts(undefined, undefined, true);
            setProducts(data);
        } catch (error) {
            console.error("Failed to load products", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleCreate = () => {
        setCurrentProduct({
            name: "",
            description: "",
            price: 0,
            category: "PS5",
            stock: 1,
            images: [],
            type: 'buy',
            features: [],
            status: 'available'
        });
        setIsEditing(true);
    };

    const handleEdit = (product: Product) => {
        setCurrentProduct({ ...product });
        setIsEditing(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("⚠️ PROTOCOL BREACH: Permanently delete this asset from registry?")) return;
        try {
            await deleteProduct(id);
            await loadProducts();
        } catch (error) {
            alert("Deletion protocol failed.");
        }
    };

    const handleSave = async () => {
        if (!currentProduct.name || !currentProduct.price) {
            alert("Primary identifiers (Name/Price) required!");
            return;
        }

        setIsSaving(true);
        try {
            const payload = { ...currentProduct } as Partial<Product>;
            if (currentProduct.id) {
                await updateProduct(currentProduct.id, payload);
            } else {
                await createProduct(payload as Product);
            }
            await loadProducts();
            setIsEditing(false);
        } catch (error) {
            console.error("Transmission error", error);
            alert("Data transmission failed.");
        } finally {
            setIsSaving(false);
        }
    };

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.category.toLowerCase().includes(search.toLowerCase());
        const matchesType = activeFilter === 'ALL' || p.type === activeFilter;
        return matchesSearch && matchesType;
    });

    const getFilterIcon = (type: string) => {
        switch (type) {
            case 'buy': return <ShoppingBag size={14} />;
            case 'rent': return <Gamepad2 size={14} />;
            case 'trade-in': return <RefreshCw size={14} />;
            default: return <Filter size={14} />;
        }
    };

    if (isLoading) return (
        <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-[var(--accent-color)] font-mono tracking-[0.4em] text-[10px] uppercase">
            <div className="w-16 h-[2px] bg-[var(--accent-color)] mb-4 animate-pulse shadow-[0_0_15px_var(--accent-color)]" />
            Synchronizing Global Index...
        </div>
    );

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[var(--accent-color)] selection:text-black pt-24 pb-20 p-8">
            <div className="max-w-[1600px] mx-auto">
                <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-color)] to-white uppercase">
                            Asset <span className="text-white/20">Manifest</span>
                        </h1>
                        <p className="text-gray-500 font-mono text-[10px] uppercase tracking-[0.3em] mt-1">Global Stock Distribution & Inventory Registry</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="bg-white/5 p-1.5 rounded-2xl border border-white/10 flex shadow-xl">
                            {(['ALL', 'buy', 'rent', 'trade-in'] as const).map(f => (
                                <button
                                    key={f}
                                    onClick={() => setActiveFilter(f)}
                                    className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeFilter === f
                                        ? 'bg-[var(--accent-color)] text-white shadow-lg shadow-[var(--accent-color)]/20'
                                        : 'text-gray-500 hover:text-white'
                                        }`}
                                >
                                    {getFilterIcon(f)} {f}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={handleCreate}
                            className="bg-white text-black px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:bg-[var(--accent-color)] hover:text-white shadow-xl hover:shadow-[var(--accent-color)]/20 active:scale-95 flex items-center gap-2"
                        >
                            <Plus size={16} /> New Asset
                        </button>
                    </div>
                </header>

                <div className="mb-10 relative max-w-xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                    <input
                        type="text"
                        placeholder="SEARCH BY IDENTIFIER OR TYPE..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-2xl py-5 pl-12 pr-4 text-xs font-bold uppercase tracking-widest placeholder:text-gray-700 outline-none transition-all focus:border-[var(--accent-color)]"
                    />
                </div>

                <div className="bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/[0.02] border-b border-white/5 text-[10px] uppercase font-black tracking-widest text-gray-500">
                                <tr>
                                    <th className="p-8">Asset Profile</th>
                                    <th className="p-8">Classification</th>
                                    <th className="p-8">Unit Count</th>
                                    <th className="p-8">valuation</th>
                                    <th className="p-8 text-right pr-12">Action Protocol</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredProducts.map(product => (
                                    <tr key={product.id} className="hover:bg-white/[0.01] transition-all group">
                                        <td className="p-8">
                                            <div className="flex items-center gap-6">
                                                <div className="w-20 h-20 rounded-2xl bg-black border border-white/10 overflow-hidden relative group-hover:border-[var(--accent-color)]/50 transition-colors">
                                                    <img
                                                        src={product.images?.[0] || product.image || "/images/products/ps5.png"}
                                                        className="w-full h-full object-contain opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                                                    />
                                                    {product.status === 'hidden' && (
                                                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-black uppercase tracking-tight text-white group-hover:text-[var(--accent-color)] transition-colors">{product.name}</h3>
                                                    <p className="text-[10px] text-gray-500 font-mono mt-1 opacity-60">REF// {product.id.slice(0, 12).toUpperCase()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <div className="flex flex-col items-start gap-2">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] border ${product.type === 'buy' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' :
                                                    product.type === 'rent' ? 'bg-purple-500/5 text-purple-500 border-purple-500/20' :
                                                        'bg-orange-500/5 text-orange-500 border-orange-500/20'
                                                    }`}>
                                                    {product.type}
                                                </span>
                                                <span className="text-[10px] text-gray-500 font-black uppercase bg-white/5 px-3 py-1 rounded-lg tracking-widest">{product.category}</span>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <div className="flex flex-col gap-1">
                                                <span className={`text-xl font-black italic ${product.stock > 0 ? 'text-white' : 'text-red-500'}`}>
                                                    {product.stock.toString().padStart(2, '0')}
                                                </span>
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${product.stock > 2 ? 'text-gray-500' : 'text-red-500/50'}`}>
                                                    {product.stock > 0 ? 'OPERATIONAL' : 'DEPLETED'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <span className="font-black italic text-[var(--accent-color)] text-2xl tracking-tighter">₹{product.price.toLocaleString()}</span>
                                        </td>
                                        <td className="p-8 text-right pr-12">
                                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all border border-white/5 shadow-xl"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="p-3 bg-red-500/5 hover:bg-red-500 hover:text-white rounded-xl text-red-500 transition-all border border-red-500/10 shadow-xl"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal remains largely same with color updates */}
            {isEditing && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-[#0A0A0A] border border-white/10 w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                    >
                        <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                            <div>
                                <h2 className="text-3xl font-black uppercase italic tracking-tighter flex items-center gap-4">
                                    <div className="p-3 bg-[var(--accent-color)]/10 rounded-2xl text-[var(--accent-color)]">
                                        {currentProduct.id ? <Edit2 size={24} /> : <Plus size={24} />}
                                    </div>
                                    {currentProduct.id ? "Asset Reconfiguration" : "Asset Initialization"}
                                </h2>
                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.4em] mt-2">Modify global distribution parameters</p>
                            </div>
                            <button onClick={() => setIsEditing(false)} className="p-4 bg-white/5 rounded-2xl text-gray-500 hover:text-white transition-all hover:bg-white/10">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-10 overflow-y-auto custom-scrollbar flex-1">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Asset Designation</label>
                                        <input
                                            value={currentProduct.name}
                                            onChange={e => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-2xl p-5 text-white focus:border-[var(--accent-color)] outline-none font-black text-xl italic uppercase tracking-tight"
                                            placeholder="PlayStation 5 Pro"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Core Protocol</label>
                                            <select
                                                value={currentProduct.type}
                                                onChange={e => setCurrentProduct({ ...currentProduct, type: e.target.value as ProductType })}
                                                className="w-full bg-black border border-white/10 rounded-2xl p-5 text-xs font-black uppercase tracking-widest text-white focus:border-[var(--accent-color)] outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="buy">Sales Operation</option>
                                                <option value="rent">Rental Fleet</option>
                                                <option value="trade-in">Market Exchange</option>
                                            </select>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sector</label>
                                            <select
                                                value={currentProduct.category}
                                                onChange={e => setCurrentProduct({ ...currentProduct, category: e.target.value as ProductCategory })}
                                                className="w-full bg-black border border-white/10 rounded-2xl p-5 text-xs font-black uppercase tracking-widest text-white focus:border-[var(--accent-color)] outline-none appearance-none cursor-pointer"
                                            >
                                                {['PS5', 'PS4', 'Xbox', 'VR', 'Handheld', 'Accessory', 'Game'].map(c => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Base Valuation (₹)</label>
                                            <input
                                                type="number"
                                                value={currentProduct.price}
                                                onChange={e => setCurrentProduct({ ...currentProduct, price: Number(e.target.value) })}
                                                className="w-full bg-black border border-white/10 rounded-2xl p-5 text-[var(--accent-color)] focus:border-[var(--accent-color)] outline-none font-black text-2xl italic tracking-tighter"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Reserve Units</label>
                                            <input
                                                type="number"
                                                value={currentProduct.stock}
                                                onChange={e => setCurrentProduct({ ...currentProduct, stock: Number(e.target.value) })}
                                                className="w-full bg-black border border-white/10 rounded-2xl p-5 text-white focus:border-[var(--accent-color)] outline-none font-mono text-xl font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Asset Visual Source</label>
                                        <input
                                            value={currentProduct.images?.[0] || ""}
                                            onChange={e => setCurrentProduct({ ...currentProduct, images: [e.target.value] })}
                                            className="w-full bg-black border border-white/10 rounded-2xl p-5 text-white focus:border-[var(--accent-color)] outline-none text-[10px] font-mono"
                                            placeholder="HTTPS://MANIFEST-CDN.COM/ASSET.JPG"
                                        />
                                        <div className="mt-4 aspect-video bg-black rounded-[2rem] border border-white/10 overflow-hidden flex items-center justify-center relative group">
                                            {(currentProduct.images?.[0] || currentProduct.image) ? (
                                                <img src={currentProduct.images?.[0] || currentProduct.image} className="w-full h-full object-contain p-8" />
                                            ) : (
                                                <div className="text-gray-800 flex flex-col items-center">
                                                    <ImageIcon size={48} strokeWidth={1} />
                                                    <span className="text-[9px] mt-4 uppercase font-black tracking-[0.5em]">No Visual Data</span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Asset Briefing</label>
                                        <textarea
                                            rows={4}
                                            value={currentProduct.description}
                                            onChange={e => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-2xl p-5 text-white focus:border-[var(--accent-color)] outline-none resize-none text-[11px] font-bold leading-relaxed uppercase"
                                            placeholder="Detailed asset specifications..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-10 border-t border-white/5 bg-white/[0.01] flex justify-end gap-6">
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-white transition-all"
                            >
                                Abort
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex items-center gap-3 bg-[var(--accent-color)] hover:brightness-110 text-white px-10 py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl shadow-[var(--accent-color)]/20 active:scale-95 disabled:opacity-50"
                            >
                                <Save size={18} />
                                {isSaving ? "TRANSMITTING..." : "COMMIT TO REGISTRY"}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
