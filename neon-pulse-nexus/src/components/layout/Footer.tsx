import { Terminal, Github, Twitter, Layers } from "lucide-react";
import Link from "next/link";

export const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative bg-[#050505] border-t border-white/5 pt-20 pb-10 overflow-hidden">
            {/* Scanline pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />

            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <Terminal className="text-cyan-photon" size={24} />
                        <span className="font-orbitron font-black text-2xl italic tracking-tighter uppercase">
                            NEON<span className="text-cyan-photon">PULSE</span>
                        </span>
                    </div>
                    <p className="text-gray-500 max-w-sm text-sm leading-relaxed font-light mb-8">
                        Architecting the digital frontier. We bridge the gap between high-octane anime aesthetics
                        and cutting-edge cyberpunk infrastructure. The future is coded in neon.
                    </p>
                    <div className="flex gap-4">
                        <Link href="#" className="w-10 h-10 rounded-lg glass flex items-center justify-center text-gray-400 hover:text-cyan-photon transition-all hover:neon-border-violet">
                            <Github size={18} />
                        </Link>
                        <Link href="#" className="w-10 h-10 rounded-lg glass flex items-center justify-center text-gray-400 hover:text-violet-hyper transition-all hover:neon-border-violet">
                            <Twitter size={18} />
                        </Link>
                        <Link href="#" className="w-10 h-10 rounded-lg glass flex items-center justify-center text-gray-400 hover:text-blue-electric transition-all hover:neon-border-violet">
                            <Layers size={18} />
                        </Link>
                    </div>
                </div>

                <div>
                    <h4 className="font-orbitron text-xs font-bold uppercase tracking-[0.3em] mb-8 text-cyan-photon">Protocol</h4>
                    <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <li><Link href="#" className="hover:text-white transition-colors">Neural Sync</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">Data Mining</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">Interface</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">Security</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-orbitron text-xs font-bold uppercase tracking-[0.3em] mb-8 text-violet-hyper">System</h4>
                    <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">API Keys</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">Changelog</Link></li>
                        <li><Link href="#" className="hover:text-white transition-colors">Operational Status</Link></li>
                    </ul>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase tracking-[0.2em] text-gray-600">
                <p>© {currentYear} NEON PULSE NEXUS. ALL SYSTEMS OPERATIONAL.</p>
                <div className="flex gap-8">
                    <Link href="#" className="hover:text-gray-400">Privacy Policy</Link>
                    <Link href="#" className="hover:text-gray-400">Terms of Service</Link>
                </div>
            </div>
        </footer>
    );
};
