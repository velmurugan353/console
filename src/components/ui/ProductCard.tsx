import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { cn } from "@/utils/cn";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export interface ProductCardProps {
    id: string;
    name: string;
    description?: string;
    price: number | string;
    image: string;
    badges?: { text: string; variant?: "default" | "secondary" | "destructive" | "outline" | "glass" }[];
    action?: {
        type: "link" | "button";
        href?: string;
        onClick?: () => void;
        label?: string;
        icon?: React.ReactNode;
    };
    secondaryAction?: {
        label: string;
        onClick?: () => void;
    };
    className?: string;
    featured?: boolean;
}

export function ProductCard({
    id,
    name,
    description,
    price,
    image,
    badges = [],
    action,
    secondaryAction,
    className,
    featured = false,
}: ProductCardProps) {
    return (
        <div
            className={cn(
                "group bg-card border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col relative transition-all duration-500 hover:border-primary/50 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(168,85,247,0.1)]",
                featured && "ring-1 ring-primary/50",
                className
            )}
        >
            {/* Image Container */}
            <div className="relative aspect-square w-full bg-[#121212] rounded-[2rem] overflow-hidden flex items-center justify-center p-8 m-1">

                {/* Badges Overlay */}
                <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
                    {badges.map((badge, index) => (
                        <Badge key={index} variant={badge.variant || "default"}>
                            {badge.text}
                        </Badge>
                    ))}
                </div>

                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110"
                />

                {/* Gradient Overlay on Hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            {/* Content */}
            <div className="flex flex-col flex-1 p-6 space-y-4">
                <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-1">
                        {name}
                    </h3>
                    {description && (
                        <p className="text-gray-500 text-xs line-clamp-2 mt-2 leading-relaxed">
                            {description}
                        </p>
                    )}
                </div>

                <div className="pt-4 mt-auto flex items-end justify-between gap-4 border-t border-white/5">
                    <div>
                        {secondaryAction && (
                            <div className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">
                                {secondaryAction.label}
                            </div>
                        )}
                        <div className="text-2xl font-black text-white italic tracking-tighter">
                            {typeof price === 'number' ? `₹${price.toLocaleString()}` : price}
                        </div>
                    </div>

                    {action && (
                        action.type === 'link' && action.href ? (
                            <Link href={action.href}>
                                <Button size="icon" className="rounded-2xl h-12 w-12 hover:scale-110 transition-transform">
                                    {action.icon || <ArrowRight size={20} />}
                                </Button>
                            </Link>
                        ) : (
                            <Button
                                size="icon"
                                className="rounded-2xl h-12 w-12 hover:scale-110 transition-transform"
                                onClick={action.onClick}
                            >
                                {action.icon || <ShoppingBag size={20} />}
                            </Button>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
