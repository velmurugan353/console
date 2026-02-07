import type { Metadata } from "next";
import "./globals.css";
import { BackgroundParticles } from "@/components/ui/BackgroundParticles";

export const metadata: Metadata = {
  title: "NEON PULSE NEXUS | Futuristic Anime & Cyberpunk UI",
  description: "Experience the future of web design with our cinematic, high-performance cyberpunk interface.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="antialiased selection:bg-cyan-photon selection:text-black bg-[#050505] min-h-screen relative">
        <BackgroundParticles />
        {/* Global Scanning Beam */}
        <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-photon/10 to-transparent z-[100] animate-pulse pointer-events-none" />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
