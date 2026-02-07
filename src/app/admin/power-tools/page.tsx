"use client";

import { useState, useEffect, useRef } from "react";
import {
    Terminal,
    Zap,
    Trash2,
    RefreshCw,
    Save,
    Search,
    ChevronRight,
    Activity,
    Database,
    Cpu,
    HardDrive,
    AlertCircle,
    ArrowLeft,
    ShieldCheck,
    Command
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { getProducts, updateProduct } from "@/services/products";

interface SystemLog {
    id: string;
    timestamp: string;
    level: 'INFO' | 'WARN' | 'ERR' | 'SYS';
    msg: string;
}

export default function PowerToolsPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [bulkPriceChange, setBulkPriceChange] = useState(0);
    const [logs, setLogs] = useState<SystemLog[]>([]);
    const [stats, setStats] = useState({
        cpu: 0,
        mem: 42,
        db: "Stable",
        ping: 12
    });

    // POS Scanner State
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [scanInput, setScanInput] = useState("");
    const [scannerSession, setScannerSession] = useState<any[]>([]);

    // View State
    const [viewType, setViewType] = useState<'list' | 'grid'>('list');
    const [stockChanges, setStockChanges] = useState<Record<string, number>>({});

    const logContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadData();
        loadAuditTrail(); // Load persisted logs
        startSimulatedLogs();
        const interval = setInterval(updateStats, 2000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    const loadAuditTrail = () => {
        const saved = localStorage.getItem('audit_trail');
        if (saved) {
            setLogs(JSON.parse(saved));
        }
    };

    const persistLog = (log: SystemLog) => {
        const current = JSON.parse(localStorage.getItem('audit_trail') || '[]');
        const updated = [...current.slice(-49), log];
        localStorage.setItem('audit_trail', JSON.stringify(updated));
    };

    const addLog = (msg: string, level: SystemLog['level'] = 'INFO') => {
        const newLog: SystemLog = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toLocaleTimeString(),
            level,
            msg
        };
        setLogs(prev => {
            const updated = [...prev.slice(-19), newLog];
            return updated;
        });
        persistLog(newLog);
    };

    const handleQuickScan = (e: React.FormEvent) => {
        e.preventDefault();
        if (!scanInput) return;

        // Simulate lookup
        const product = products.find(p =>
            p.name.toLowerCase().includes(scanInput.toLowerCase()) ||
            p.id.includes(scanInput)
        );

        if (product) {
            setScannerSession(prev => [...prev, { ...product, scanTime: new Date().toLocaleTimeString() }]);
            addLog(`Scanner Resolved: ${product.name} [ID: ${product.id.slice(0, 8)}]`, 'INFO');
        } else {
            addLog(`Scanner Fault: No asset matches "${scanInput}"`, 'ERR');
        }
        setScanInput("");
    };

    const finishScannerSession = () => {
        if (scannerSession.length === 0) return;
        addLog(`POS Session Finalized: ${scannerSession.length} assets transferred to checkout`, 'SYS');
        setScannerSession([]);
        setIsScannerOpen(false);
        alert("Session transferred to POS Terminal!");
    };

    const loadData = async () => {
        try {
            const p = await getProducts();
            setProducts(p || []);
        } catch (e) {
            console.error(e);
        }
    };

    const updateStats = () => {
        setStats({
            cpu: Math.floor(Math.random() * 15) + 5,
            mem: 40 + Math.floor(Math.random() * 5),
            db: "Online",
            ping: 10 + Math.floor(Math.random() * 10)
        });
    };

    const startSimulatedLogs = () => {
        const mockMsgs = [
            { msg: "Supabase connection established", lvl: 'SYS' as const },
            { msg: "Cache invalidated for route /admin/products", lvl: 'INFO' as const },
            { msg: "High traffic detected on POS terminal", lvl: 'WARN' as const },
            { msg: "Database indexing complete", lvl: 'INFO' as const },
            { msg: "Fleet unit SN-PS5-102 returned to Available state", lvl: 'INFO' as const },
            { msg: "Visual settings sync complete", lvl: 'SYS' as const }
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (isScannerOpen) return; // Pause during scanning
            const m = mockMsgs[i % mockMsgs.length];
            addLog(m.msg, m.lvl);
            i++;
        }, 8000);
    };

    const toggleSelect = (id: string) => {
        setSelectedProducts(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        );
    };

    const handleBulkPriceApply = async () => {
        if (selectedProducts.length === 0 || bulkPriceChange === 0) return;
        addLog(`MASTER OVERRIDE: Bulk price change ${bulkPriceChange}% on ${selectedProducts.length} assets`, 'WARN');

        try {
            for (const id of selectedProducts) {
                const product = products.find(p => p.id === id);
                if (product) {
                    const newPrice = Math.round(product.price * (1 + bulkPriceChange / 100));
                    await updateProduct(id, { price: newPrice });
                }
            }
            addLog("Global transformation sequence successful", 'SYS');
            alert("Prices updated successfully!");
            loadData();
            setSelectedProducts([]);
            setBulkPriceChange(0);
        } catch (e) {
            addLog("Transformation interrupted: Storage fault", 'ERR');
        }
    };

    const handleStockUpdate = async () => {
        const count = Object.keys(stockChanges).length;
        if (count === 0) return;

        addLog(`GRID SYNC: Updating stock levels for ${count} units`, 'INFO');
        try {
            for (const [id, stock] of Object.entries(stockChanges)) {
                await updateProduct(id, { stock });
            }
            addLog("Grid Sync Successful", 'SYS');
            alert("Inventory counts synced!");
            setStockChanges({});
            loadData();
        } catch (e) {
            addLog("Sync failed: Data corruption in stream", 'ERR');
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white p-8 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-gray-500 hover:text-white">
                            <ArrowLeft size={20} />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="text-cyan-400" size={24} />
                                <h1 className="text-2xl font-black uppercase italic tracking-tighter">System Power Tools</h1>
                            </div>
                            <p className="text-gray-500 font-mono text-[10px] uppercase tracking-widest">Advanced Kernel Operations Terminal</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1">
                            <button
                                onClick={() => setViewType('list')}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewType === 'list' ? 'bg-blue-500 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                            >
                                Multi-Select
                            </button>
                            <button
                                onClick={() => setViewType('grid')}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewType === 'grid' ? 'bg-blue-500 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                            >
                                Spreadsheet
                            </button>
                        </div>
                        <div className="flex items-center gap-6 bg-white/5 border border-white/10 rounded-2xl px-6 py-3 shadow-2xl">
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">DB Status</span>
                                <span className="text-[10px] font-bold text-green-500 flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> {stats.db}
                                </span>
                            </div>
                            <div className="h-6 w-px bg-white/10" />
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Latency</span>
                                <span className="text-[10px] font-mono font-bold text-cyan-400">{stats.ping}ms</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">

                    {/* Left content area (8 col) */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl overflow-hidden flex flex-col h-[600px] shadow-2xl relative">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] -z-10" />

                            <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                                        {viewType === 'list' ? <RefreshCw size={18} /> : <Database size={18} />}
                                    </div>
                                    <h2 className="text-sm font-black uppercase tracking-widest">
                                        {viewType === 'list' ? 'Bulk Record Transformer' : 'Inventory Master Grid'}
                                    </h2>
                                </div>
                                <div className="flex items-center gap-4">
                                    {viewType === 'list' ? (
                                        <div className="flex items-center gap-2 bg-black border border-white/10 rounded-xl px-3 py-1.5">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">Selected: {selectedProducts.length}</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 bg-black border border-white/10 rounded-xl px-3 py-1.5">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">Pending Changes: {Object.keys(stockChanges).length}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
                                {viewType === 'list' ? (
                                    <div className="p-6 space-y-2">
                                        {products.map(product => (
                                            <button
                                                key={product.id}
                                                onClick={() => toggleSelect(product.id)}
                                                className={`w-full flex items-center gap-4 p-3 rounded-2xl border transition-all text-left group ${selectedProducts.includes(product.id)
                                                    ? 'bg-blue-500/20 border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.1)]'
                                                    : 'bg-white/5 border-white/5 hover:border-white/20'
                                                    }`}
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 overflow-hidden shrink-0">
                                                    <img src={product.image || product.images?.[0]} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-xs font-bold text-white truncate group-hover:text-blue-400 transition-colors uppercase tracking-tight">{product.name}</h4>
                                                    <p className="text-[9px] text-gray-500 uppercase font-mono">{product.category} • Current: ₹{product.price}</p>
                                                </div>
                                                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${selectedProducts.includes(product.id)
                                                    ? 'bg-blue-500 border-blue-500 text-black'
                                                    : 'bg-black border-white/10 text-transparent'
                                                    }`}>
                                                    <Save size={12} />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    /* Spreadsheet Grid View */
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-black/50 sticky top-0 z-10">
                                            <tr>
                                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5">Asset Manifest</th>
                                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5">Category</th>
                                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5 text-right">Current Price</th>
                                                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5 text-center">Stock Level</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {products.map(product => (
                                                <tr key={product.id} className="group hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded bg-black border border-white/10 overflow-hidden">
                                                                <img src={product.image || product.images?.[0]} className="w-full h-full object-cover opacity-50" />
                                                            </div>
                                                            <span className="text-[10px] font-bold text-gray-300 group-hover:text-white uppercase truncate max-w-[200px]">{product.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-[9px] font-mono text-gray-600 uppercase">{product.category}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <span className="text-[10px] font-mono text-cyan-500 font-bold">₹{product.price}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-center">
                                                            <input
                                                                type="number"
                                                                defaultValue={product.stock}
                                                                onChange={e => setStockChanges(prev => ({ ...prev, [product.id]: Number(e.target.value) }))}
                                                                className="w-20 bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-center font-mono text-[10px] font-bold text-white focus:border-blue-500 outline-none"
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            <div className="p-6 bg-black border-t border-white/10 flex items-center gap-4">
                                {viewType === 'list' ? (
                                    <>
                                        <div className="flex-1 flex items-center gap-4 bg-white/5 rounded-2xl p-4 border border-white/5">
                                            <div className="flex flex-col flex-1">
                                                <label className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Global Price Adjustment (%)</label>
                                                <input
                                                    type="number"
                                                    value={bulkPriceChange}
                                                    onChange={e => setBulkPriceChange(Number(e.target.value))}
                                                    className="bg-transparent text-xl font-mono font-bold text-white outline-none"
                                                    placeholder="0"
                                                />
                                            </div>
                                            <div className="flex flex-col text-right">
                                                <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Impact</span>
                                                <span className={`text-sm font-mono font-bold ${bulkPriceChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                    {bulkPriceChange >= 0 ? '+' : ''}{bulkPriceChange}%
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleBulkPriceApply}
                                            disabled={selectedProducts.length === 0}
                                            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:grayscale text-black h-[74px] px-8 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2"
                                        >
                                            <Zap size={18} /> Apply Logic
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={handleStockUpdate}
                                        disabled={Object.keys(stockChanges).length === 0}
                                        className="w-full bg-blue-500 hover:bg-blue-400 disabled:bg-gray-800 disabled:text-gray-600 text-white py-6 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl flex items-center justify-center gap-3"
                                    >
                                        <Save size={18} /> Sync Local Catalog with Kernel Stock
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Health Console & Stats (4 cols) */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">

                        {/* Real-time Health Monitor */}
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500 opacity-20" />
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-cyan-500/10 text-cyan-500 rounded-lg">
                                    <Activity size={18} />
                                </div>
                                <h2 className="text-sm font-black uppercase tracking-widest">System Health Console</h2>
                            </div>

                            <div className="space-y-6">
                                {/* CPU */}
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                        <span className="flex items-center gap-2"><Cpu size={12} /> Unit Utilization</span>
                                        <span className="font-mono">{stats.cpu}%</span>
                                    </div>
                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            animate={{ width: `${stats.cpu}%` }}
                                            className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                                        />
                                    </div>
                                </div>

                                {/* Memory */}
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                        <span className="flex items-center gap-2"><HardDrive size={12} /> Buffer Memory</span>
                                        <span className="font-mono">{stats.mem}%</span>
                                    </div>
                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            animate={{ width: `${stats.mem}%` }}
                                            className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Event Logs Terminal / Audit Trail */}
                        <div className="bg-black border border-white/10 rounded-3xl flex flex-col h-[354px] overflow-hidden shadow-2xl">
                            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Terminal size={14} className="text-green-500" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Audit Trail / Kernel Stream</span>
                                </div>
                                <button
                                    onClick={() => { localStorage.removeItem('audit_trail'); setLogs([]); addLog("Audit logs cleared by root", 'WARN'); }}
                                    className="text-[8px] font-black uppercase tracking-widest text-gray-600 hover:text-red-500 transition-colors"
                                >
                                    Clear Trail
                                </button>
                            </div>
                            <div
                                ref={logContainerRef}
                                className="flex-1 p-4 font-mono text-[10px] overflow-y-auto space-y-1.5 custom-scrollbar"
                            >
                                {logs.length === 0 && <div className="text-gray-800 italic">No events recorded in this session...</div>}
                                {logs.map(log => (
                                    <div key={log.id} className="flex gap-3 leading-relaxed">
                                        <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                                        <span className={`font-bold shrink-0 ${log.level === 'INFO' ? 'text-blue-400' :
                                            log.level === 'WARN' ? 'text-amber-400' :
                                                log.level === 'ERR' ? 'text-red-400' : 'text-cyan-400'
                                            }`}>[{log.level}]</span>
                                        <span className="text-gray-300 break-all">{log.msg}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* POS Quick Access Tool */}
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIsScannerOpen(true)}
                            className="p-6 rounded-3xl bg-gradient-to-br from-cyan-900/40 to-blue-900/40 border-2 border-cyan-500/30 group hover:border-cyan-500/60 transition-all cursor-pointer shadow-xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all">
                                <Zap size={48} className="text-cyan-400" />
                            </div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400 mb-1 flex items-center gap-2">
                                <Command size={14} /> Quick POS Scanner <ChevronRight size={16} />
                            </h3>
                            <p className="text-[10px] text-gray-500 leading-relaxed font-bold uppercase tracking-wider">Launch high-speed checkout engine</p>
                        </motion.div>

                    </div>
                </div>
            </div>

            {/* POS SCANNER OVERLAY */}
            <AnimatePresence>
                {isScannerOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-8"
                    >
                        <div className="max-w-4xl w-full grid grid-cols-12 gap-12">
                            {/* Left: Input (8 cols) */}
                            <div className="col-span-12 md:col-span-8 space-y-12">
                                <div className="space-y-4">
                                    <button
                                        onClick={() => setIsScannerOpen(false)}
                                        className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white flex items-center gap-2 transition-colors mb-8"
                                    >
                                        <ArrowLeft size={14} /> Abort Session
                                    </button>
                                    <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Power Scanner <span className="text-cyan-500">Active</span></h2>
                                    <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">Awaiting Barcode / Serial Input</p>
                                </div>

                                <form onSubmit={handleQuickScan} className="relative group">
                                    <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-3xl blur opacity-20 group-focus-within:opacity-40 transition-opacity"></div>
                                    <input
                                        autoFocus
                                        value={scanInput}
                                        onChange={e => setScanInput(e.target.value)}
                                        placeholder="SCAN UNIT BARCODE..."
                                        className="relative w-full bg-black border-2 border-white/10 rounded-3xl px-8 py-10 text-4xl font-black uppercase tracking-widest text-white outline-none focus:border-cyan-500 transition-all placeholder-gray-800"
                                    />
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-xl text-[10px] font-black text-cyan-500 uppercase tracking-widest animate-pulse">
                                        Laser Signal Stable
                                    </div>
                                </form>

                                <div className="grid grid-cols-3 gap-6">
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Session Buffer</span>
                                        <span className="text-3xl font-black text-white">{scannerSession.length} Assets</span>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Total Value</span>
                                        <span className="text-3xl font-black text-cyan-500">₹{scannerSession.reduce((sum, item) => sum + item.price, 0)}</span>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Resolution Rate</span>
                                        <span className="text-3xl font-black text-green-500">100%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Session Preview (4 cols) */}
                            <div className="col-span-12 md:col-span-4 bg-white/5 border border-white/10 rounded-[2.5rem] flex flex-col p-6 h-[70vh] shadow-2xl">
                                <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-6 px-2">Session Manifest</h3>
                                <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar px-2">
                                    {scannerSession.length === 0 && (
                                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-20">
                                            <Zap size={64} />
                                            <p className="text-[10px] font-black uppercase tracking-widest">No data in buffer</p>
                                        </div>
                                    )}
                                    {scannerSession.map((item, idx) => (
                                        <motion.div
                                            initial={{ x: 20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            key={idx}
                                            className="bg-black border border-white/10 rounded-2xl p-4 flex gap-4 items-center group"
                                        >
                                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/5 shrink-0">
                                                <img src={item.image || item.images?.[0]} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-[10px] font-black text-white truncate uppercase">{item.name}</h4>
                                                <p className="text-[8px] font-mono text-cyan-400">@{item.scanTime}</p>
                                            </div>
                                            <button
                                                onClick={() => setScannerSession(prev => prev.filter((_, i) => i !== idx))}
                                                className="text-gray-700 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                                <div className="mt-6 pt-6 border-t border-white/10">
                                    <button
                                        onClick={finishScannerSession}
                                        disabled={scannerSession.length === 0}
                                        className="w-full bg-[#10B981] hover:bg-[#059669] disabled:bg-gray-800 disabled:text-gray-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-[0_0_25px_rgba(16,185,129,0.3)] active:scale-95 flex items-center justify-center gap-3"
                                    >
                                        <ShieldCheck size={20} /> Deploy to POS
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Scanner Effects */}
                        <div className="fixed top-0 left-0 w-full h-1 bg-cyan-500/20 blur-sm animate-[scan_4s_linear_infinite]" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Background Aesthetic */}
            <div className="fixed inset-0 pointer-events-none -z-10 bg-[#050505] overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/5 blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px]" />
            </div>
        </div>
    );
}
