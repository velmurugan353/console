"use client";

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    accentColor?: "cyan" | "violet" | "blue";
    className?: string;
}

export const FeatureCard = ({
    title,
    description,
    icon: Icon,
    accentColor = "cyan",
    className
}: FeatureCardProps) => {
    const colors = {
        cyan: "text-cyan-photon group-hover:drop-shadow-[0_0_8px_#00F2FF]",
        violet: "text-violet-hyper group-hover:drop-shadow-[0_0_8px_#BC00FF]",
        blue: "text-blue-electric group-hover:drop-shadow-[0_0_8px_#0066FF]"
    };

    const borderColors = {
        cyan: "hover:border-cyan-photon/50",
        violet: "hover:border-violet-hyper/50",
        blue: "hover:border-blue-electric/50"
    };

    return (
        <motion.div
            whileHover={{ y: -10 }}
            className={cn("group h-full", className)}
        >
            <GlassPanel
                intensity="medium"
                className={cn(
                    "h-full p-8 transition-all duration-500 border-white/5",
                    borderColors[accentColor]
                )}
            >
                <div className="space-y-6">
                    <div className={cn(
                        "w-12 h-12 rounded-xl glass flex items-center justify-center transition-all duration-500",
                        colors[accentColor]
                    )}>
                        <Icon size={24} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold uppercase tracking-tight text-white group-hover:text-cyan-photon transition-colors">
                            {title}
                        </h3>
                        <p className="text-sm text-gray-500 leading-relaxed font-light">
                            {description}
                        </p>
                    </div>

                    <div className="pt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 group-hover:text-white transition-colors">
                        <span className="w-1 h-1 bg-currentColor rounded-full" />
                        Sync Complete
                    </div>
                </div>
            </GlassPanel>
        </motion.div>
    );
};
