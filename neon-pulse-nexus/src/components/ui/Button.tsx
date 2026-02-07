import * as React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/utils/cn";

interface ButtonProps extends HTMLMotionProps<"button"> {
    variant?: "primary" | "secondary" | "ghost" | "outline";
    size?: "sm" | "md" | "lg";
    neonEffect?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", neonEffect = true, ...props }, ref) => {
        const variants = {
            primary: "bg-cyan-photon text-black hover:bg-white shadow-[0_0_20px_rgba(0,242,255,0.4)]",
            secondary: "bg-violet-hyper text-white hover:bg-violet-500 shadow-[0_0_20px_rgba(188,0,255,0.4)]",
            ghost: "bg-transparent text-white hover:bg-white/5",
            outline: "bg-transparent border border-cyan-photon text-cyan-photon hover:bg-cyan-photon/10"
        };

        const sizes = {
            sm: "px-4 py-2 text-xs",
            md: "px-6 py-3 text-sm",
            lg: "px-8 py-4 text-lg"
        };

        return (
            <motion.button
                ref={ref}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                    "relative rounded-xl font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden",
                    variants[variant],
                    sizes[size],
                    neonEffect && "hover:drop-shadow-[0_0_10px_currentColor]",
                    className
                )}
                {...props}
            >
                {/* Scanning light animation */}
                <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                />
                <span className="relative z-10">{props.children as React.ReactNode}</span>
            </motion.button>
        );
    }
);

Button.displayName = "Button";
