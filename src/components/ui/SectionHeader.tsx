import Link from "next/link";
import { cn } from "@/utils/cn";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    linkText?: string;
    linkHref?: string;
    align?: "left" | "center" | "right";
    className?: string;
}

export function SectionHeader({
    title,
    subtitle,
    linkText,
    linkHref,
    align = "center",
    className,
}: SectionHeaderProps) {
    return (
        <div
            className={cn(
                "mb-12 md:mb-16",
                {
                    "text-center": align === "center",
                    "text-left": align === "left",
                    "text-right": align === "right",
                },
                className
            )}
        >
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-white italic tracking-tighter uppercase mb-4 relative inline-block">
                {title}
            </h2>

            {align === "center" && (
                <div className="h-1 w-20 bg-primary mx-auto rounded-full mb-6" />
            )}

            {subtitle && (
                <p className="text-gray-400 max-w-2xl mx-auto text-lg md:text-xl font-light">
                    {subtitle}
                </p>
            )}

            {linkText && linkHref && (
                <div className="mt-6">
                    <Link
                        href={linkHref}
                        className="inline-flex items-center gap-2 text-primary font-bold uppercase tracking-widest hover:text-white transition-colors text-sm"
                    >
                        {linkText} <ArrowRight size={16} />
                    </Link>
                </div>
            )}
        </div>
    );
}
