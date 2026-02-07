"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ShoppingBag,
    Filter,
    Gamepad2,
    Monitor,
    Cpu,
    Gamepad,
    Search,
    ChevronRight,
    ArrowRight,
    Star,
    ShieldCheck,
    Truck,
    Trash2
} from "lucide-react";
import { Product, ProductCategory } from "@/types";
import { getProducts } from "@/services/products";
import { formatCurrency } from "@/utils/format";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { usePageSEO } from "@/hooks/use-seo";
import { cn } from "@/utils/cn";

// UI Components
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

const categories = [
    { id: 'All', icon: <ShoppingBag size={18} /> },
    { id: 'PS5', icon: <Gamepad2 size={18} /> },
    { id: 'Xbox', icon: <Gamepad size={18} /> },
    { id: 'PS4', icon: <Gamepad2 size={18} /> },
    { id: 'VR', icon: <Monitor size={18} /> },
    { id: 'Accessory', icon: <Monitor size={18} /> },
];

export default function BuyPage() {
    usePageSEO('buy');
    const { addItem } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState("");

    const [isAdmin, setIsAdmin] = useState(false);
    const [clickCount, setClickCount] = useState(0);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Product>>({});

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await getProducts('buy');
            setProducts(data);
        } catch (error) {
            console.error("Failed to load products:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSecretClick = () => {
        const newCount = clickCount + 1;
        setClickCount(newCount);
        if (newCount === 5) {
            setIsAdmin(!isAdmin);
            setClickCount(0);
        }
    };

    const handleCreate = async () => {
        if (!confirm("Create a new product?")) return;

        const newProduct = {
            name: "NEW PRODUCT",
            description: "Description here",
            price: 9999,
            type: 'buy',
            category: 'Category' as ProductCategory,
            stock: 1,
            images: ["/images/products/ps5.png"]
        };

        await import("@/services/products").then(mod => mod.createProduct(newProduct as Product));
        await loadProducts();
    };

    const startEdit = (product: Product) => {
        setEditingId(product.id);
        setEditForm({ ...product });
    };

    const handleSave = async (id: string) => {
        if (!editForm) return;

        await import("@/services/products").then(mod => mod.updateProduct(id, editForm));
        setEditingId(null);
        await loadProducts();
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        await import("@/services/products").then(mod => mod.deleteProduct(id));
        await loadProducts();
    };

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="min-h-screen relative bg-background text-foreground">
            {isAdmin && (
                <div className="fixed top-24 right-4 z-[100] bg-blue-600 text-white px-4 py-2 rounded-full font-bold uppercase tracking-widest text-xs animate-pulse shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center gap-2">
                    <span>Stock Admin Active</span>
                    <button
                        onClick={handleCreate}
                        className="bg-white/20 hover:bg-white/40 rounded-full w-6 h-6 flex items-center justify-center transition-all ml-2"
                        title="Add New Product"
                    >
                        +
                    </button>
                    <button
                        onClick={() => setIsAdmin(false)}
                        className="ml-2 hover:text-blue-200"
                    >
                        x
                    </button>
                </div>
            )}

            <div className="min-h-screen pt-24 pb-20">
                {/* Hero Section */}
                <section className="relative h-[400px] mb-16 overflow-hidden">
                    {/* Background Image with Effects */}
                    <div className="absolute inset-0 z-0">
                        <img
                            src="/images/shop-hero.png"
                            alt="Shop Hero"
                            className="w-full h-full object-cover opacity-60 scale-105 animate-pulse-slow"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background" />
                    </div>

                    <div className="relative z-10 h-full flex flex-col items-center justify-center text-center space-y-6 px-4">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={handleSecretClick}
                            className="text-5xl md:text-7xl font-black uppercase tracking-tighter italic cursor-pointer select-none text-white"
                        >OWN THE <span className="text-primary drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">ULTIMATE</span> GEAR
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-gray-400 font-mono text-sm uppercase tracking-[0.2em] max-w-2xl mx-auto"
                        >
                            Premium pre-owned and brand new consoles, games, and accessories.
                            Certified quality. Elite performance.
                        </motion.p>
                    </div>
                </section>

                <Container>
                    {/* Filter & Search Bar */}
                    <section className="mb-12">
                        <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-card p-4 rounded-3xl border border-white/5 backdrop-blur-xl">
                            {/* Category Filter */}
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
                                {categories.map((cat) => (
                                    <Button
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat.id)}
                                        variant={selectedCategory === cat.id ? "default" : "outline"}
                                        size="sm"
                                        className={cn(
                                            "rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 whitespace-nowrap",
                                            selectedCategory !== cat.id && "border-transparent bg-white/5 text-gray-400 hover:text-white"
                                        )}
                                    >
                                        {cat.icon}
                                        {cat.id}
                                    </Button>
                                ))}
                            </div>

                            {/* Search Field */}
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="text"
                                    placeholder="SEARCH GEAR..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm font-bold placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all uppercase tracking-widest text-white"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Product Grid */}
                    <section>
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                    <div key={i} className="aspect-[4/5] bg-white/5 rounded-3xl animate-pulse" />
                                ))}
                            </div>
                        ) : filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                                {filteredProducts.map((product, idx) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="group bg-card border border-white/10 rounded-3xl overflow-hidden hover:border-primary/50 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(168,85,247,0.1)] flex flex-col"
                                    >
                                        {editingId === product.id ? (
                                            <div className="p-4 space-y-3 flex-1">
                                                <input
                                                    className="w-full bg-white/5 p-2 rounded text-xs text-white border border-white/10"
                                                    placeholder="Image URL"
                                                    value={editForm.images?.[0] || ""}
                                                    onChange={e => setEditForm(prev => ({ ...prev, images: [e.target.value] }))}
                                                />
                                                <input
                                                    className="w-full bg-white/5 p-2 rounded text-sm font-bold text-white border border-white/10"
                                                    placeholder="Name"
                                                    value={editForm.name || ""}
                                                    onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                                />
                                                <input
                                                    className="w-full bg-white/5 p-2 rounded text-xs text-white border border-white/10"
                                                    placeholder="Category"
                                                    value={editForm.category || ""}
                                                    onChange={e => setEditForm(prev => ({ ...prev, category: e.target.value as ProductCategory }))}
                                                />
                                                <textarea
                                                    className="w-full bg-white/5 p-2 rounded text-xs text-white border border-white/10"
                                                    placeholder="Description"
                                                    rows={3}
                                                    value={editForm.description || ""}
                                                    onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                                />
                                                <input
                                                    className="w-full bg-white/5 p-2 rounded text-sm font-bold text-white border border-white/10"
                                                    type="number"
                                                    placeholder="Price"
                                                    value={editForm.price || 0}
                                                    onChange={e => setEditForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                                                />
                                                <div className="flex gap-2 pt-2">
                                                    <Button
                                                        onClick={() => handleSave(product.id)}
                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-xs"
                                                        size="sm"
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button
                                                        onClick={() => setEditingId(null)}
                                                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-xs"
                                                        size="sm"
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="relative aspect-square overflow-hidden bg-black/40">
                                                    {isAdmin && (
                                                        <div className="absolute top-2 right-2 z-20 flex gap-2">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    startEdit(product);
                                                                }}
                                                                className="bg-blue-600 text-white p-2 rounded-lg shadow-lg hover:scale-110 transition-transform"
                                                            >
                                                                <Filter size={14} className="rotate-180" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDelete(product.id);
                                                                }}
                                                                className="bg-red-600 text-white p-2 rounded-lg shadow-lg hover:scale-110 transition-transform"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    )}
                                                    <img
                                                        src={product.images?.[0] || "/images/products/ps5.png"}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                                </div>

                                                <div className="p-6 flex flex-col flex-1">
                                                    <div className="mb-4">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                                                                {product.category}
                                                            </Badge>
                                                            <Badge variant="outline" className="text-gray-400">
                                                                Stock: {product.stock}
                                                            </Badge>
                                                        </div>
                                                        <h3 className="text-xl font-bold uppercase italic leading-none mb-2 group-hover:text-primary transition-colors text-white">
                                                            {product.name}
                                                        </h3>
                                                        <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed">
                                                            {product.description}
                                                        </p>
                                                    </div>

                                                    <div className="mt-auto flex items-end justify-between gap-4">
                                                        <div>
                                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Starting At</p>
                                                            <p className="text-2xl font-black text-white tracking-tight">{formatCurrency(product.price)}</p>
                                                        </div>
                                                        <Button
                                                            onClick={() => addItem({
                                                                id: product.id,
                                                                name: product.name,
                                                                price: product.price,
                                                                image: product.images?.[0] || "/images/products/ps5.png",
                                                                quantity: 1
                                                            } as any)}
                                                            size="icon"
                                                            className="h-12 w-12 rounded-2xl hover:scale-110 transition-all hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                                                        >
                                                            <ShoppingBag size={20} />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-24 space-y-6">
                                <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto">
                                    <ShoppingBag className="text-gray-600" size={40} />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-bold uppercase italic">No Gear Found</h3>
                                    <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">Adjust your mission parameters or check back later.</p>
                                </div>
                                <Button
                                    onClick={() => { setSelectedCategory('All'); setSearchQuery(""); }}
                                    variant="default"
                                    className="rounded-full font-black text-xs uppercase tracking-widest"
                                >
                                    RESET FILTERS
                                </Button>
                            </div>
                        )}
                    </section>

                    {/* Why Console Zone? */}
                    <section className="mt-32">
                        <div className="border-t border-white/10 pt-20">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                                        <ShieldCheck className="text-primary" size={24} />
                                    </div>
                                    <h4 className="text-xl font-bold uppercase tracking-tight text-white">Triple-Checked Quality</h4>
                                    <p className="text-gray-500 text-sm leading-relaxed">Every console and game undergoes a rigorous 21-point software and hardware inspection before listing.</p>
                                </div>
                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                                        <Star className="text-primary" size={24} />
                                    </div>
                                    <h4 className="text-xl font-bold uppercase tracking-tight text-white">Buy Back Guarantee</h4>
                                    <p className="text-gray-500 text-sm leading-relaxed">Done with the game? We guarantee a fixed buy-back price so you never lose value on your library.</p>
                                </div>
                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                                        <Truck className="text-primary" size={24} />
                                    </div>
                                    <h4 className="text-xl font-bold uppercase tracking-tight text-white">Express Delivery</h4>
                                    <p className="text-gray-500 text-sm leading-relaxed">Orders placed before 2 PM are dispatched same-day with premium tracking across major metros.</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </Container>
            </div>
        </div>
    );
}

