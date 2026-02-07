import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    description?: string;
    align?: "left" | "center";
    className?: string;
}

export const SectionHeader = ({
    title,
    subtitle,
    description,
    align = "left",
    className
}: SectionHeaderProps) => {
    const isCenter = align === "center";

    return (
        <div className={cn(
            "mb-16 space-y-4",
            isCenter ? "text-center mx-auto" : "text-left",
            className
        )}>
            {subtitle && (
                <motion.span
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="block text-xs font-black uppercase tracking-[0.5em] text-violet-hyper mb-2"
                >
					// {subtitle}
                </motion.span>
            )}

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="relative inline-block"
            >
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none">
                    {title.split(' ').map((word, i) => (
                        <span key={i} className={i % 2 !== 0 ? "text-cyan-photon" : "text-white"}>
                            {word}{' '}
                        </span>
                    ))}
                </h2>
                {/* Motion line under title */}
                <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="h-1 bg-gradient-to-r from-cyan-photon to-transparent mt-4"
                />
            </motion.div>

            {description && (
                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className={cn(
                        "text-gray-400 text-sm md:text-base leading-relaxed max-w-2xl font-light",
                        isCenter && "mx-auto"
                    )}
                >
                    {description}
                </motion.p>
            )}
        </div>
    );
};
