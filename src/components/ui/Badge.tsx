// src/components/ui/Badge.tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn.ts";

type Warna = "abu" | "biru" | "hijau" | "merah";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
    warna?: Warna;
};

const GAYA_WARNA: Record<Warna, string> = {
    abu: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    biru: "bg-brand text-white hover:bg-brand-dark",
    hijau: "bg-success text-white hover:bg-success/90",
    merah: "bg-danger text-white hover:bg-danger-dark",
};

export function Badge({ warna = "abu", className, children, onClick, ...rest }: BadgeProps) {
    const interaktif = Boolean(onClick);

    return (
        <span
            onClick={onClick}
            className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                "transition-all duration-150 ease-out",
                interaktif && "cursor-pointer select-none hover:-translate-y-0.5 hover:shadow-sm active:scale-95",
                GAYA_WARNA[warna],
                className,
            )}
            {...rest}
        >
            {children}
        </span>
    );
}