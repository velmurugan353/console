import { HTMLMotionProps, motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface GlassPanelProps extends HTMLMotionProps<"div"> {
    intensity?: "low" | "medium" | "high";
    withGlow?: boolean;
}

export const GlassPanel = ({ className, intensity = "medium", withGlow = false, ...props }: GlassPanelProps) => {
    const intensities = {
        low: "bg-white/2 backdrop-blur-md",
        medium: "bg-white/5 backdrop-blur-xl",
        high: "bg-white/10 backdrop-blur-2xl"
    };

    return (
        <motion.div
            className={cn(
                "relative rounded-3xl border border-white/10 overflow-hidden",
                intensities[intensity],
                withGlow && "shadow-[0_0_40px_rgba(0,242,255,0.05)]",
                className
            )}
            {...props}
        >
            {/* HUD Corners */}
            <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-photon/30 rounded-tl-sm pointer-events-none" />
            <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-photon/30 rounded-br-sm pointer-events-none" />

            <div className="relative z-10">{props.children as React.ReactNode}</div>
        </motion.div>
    );
};
