// src/components/ui/Button.tsx
import type {ButtonHTMLAttributes} from "react";
import { cn } from "../../utils/cn.ts";

// Mewarisi SEMUA atribut tombol bawaan (onClick, disabled, type, dst) + varian milik kita
type Variant = "utama" | "bahaya" | "polos";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

// Nama kelas ditulis LENGKAP. Jangan merakit seperti `bg-${warna}-600`.
const GAYA_VARIAN: Record<Variant, string> = {
    utama: "bg-brand text-white hover:bg-brand-dark",
    bahaya: "bg-danger text-white hover:bg-danger-dark",
    polos: "bg-transparent text-brand hover:bg-brand-50 dark:text-blue-300",
};

export function Button({variant = "utama", className, children, ...rest}: ButtonProps) {
    return (
        <button
            type="button"
            className={cn(
                "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer",
                "disabled:cursor-not-allowed disabled:opacity-50",
                GAYA_VARIAN[variant],
                className,
            )}
            {...rest}
        >
            {children}
        </button>
    );
}