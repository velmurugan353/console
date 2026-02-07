import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { Cpu, Zap, Shield, Radio, Activity, Terminal } from "lucide-react";

const FEATURES = [
  {
    title: "Neural Core Integration",
    description: "Direct synaptic connection protocol for sub-millisecond response times across global nodes.",
    icon: Cpu,
    accent: "cyan" as const
  },
  {
    title: "Holographic Rendering",
    description: "Ultra-high definition visual projection systems that defy standard optical limitations.",
    icon: Activity,
    accent: "violet" as const
  },
  {
    title: "Encryption Matrix",
    description: "Multi-layered cryptographic shields powered by quantum-resistant algorithms.",
    icon: Shield,
    accent: "blue" as const
  },
  {
    title: "Energy Overdrive",
    description: "Dynamic power redistribution systems optimized for maximum operational throughput.",
    icon: Zap,
    accent: "cyan" as const
  },
  {
    title: "Nexus Broadcasting",
    description: "Global transmission arrays ensuring seamless data flow through the digital atmosphere.",
    icon: Radio,
    accent: "violet" as const
  },
  {
    title: "Shell Command UI",
    description: "Advanced terminal interfaces designed for elite digital architects and system pioneers.",
    icon: Terminal,
    accent: "blue" as const
  }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-photon selection:text-black">
      <Navbar />

      {/* Hero Section */}
      <Hero />

      {/* Features Section */}
      <section className="py-32 relative bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeader
            subtitle="System Architecture"
            title="THE TECH BEHIND THE GLOW"
            description="Explore the advanced protocols that power the Neon Pulse Nexus. Our infrastructure is built on principles of speed, style, and absolute digital authority."
            align="center"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-20">
            {FEATURES.map((feature, idx) => (
              <FeatureCard
                key={idx}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                accentColor={feature.accent}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Sub-CTA Section */}
      <section className="py-24 border-y border-white/5 relative bg-gradient-to-b from-[#050505] via-blue-electric/5 to-[#050505]">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <h3 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter">
            Ready to <span className="text-violet-hyper">Synchronize?</span>
          </h3>
          <p className="text-gray-400 text-sm md:text-base font-light tracking-wide max-w-2xl mx-auto">
            Login to the mainframe and begin your evolution. The Nexus is waiting for your signature signal.
            No registration required for initial phase scans.
          </p>
          <div className="pt-4">
            <button className="px-10 py-5 glass border border-violet-hyper/30 rounded-2xl text-violet-hyper text-sm font-black uppercase tracking-[0.4em] hover:bg-violet-hyper hover:text-white transition-all duration-500 hover:shadow-[0_0_30px_rgba(188,0,255,0.4)]">
              Launch System Interface
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
