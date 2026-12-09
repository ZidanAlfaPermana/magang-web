// src/components/ui/Alert.tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn.ts";

type Tipe = "info" | "sukses" | "bahaya";

type AlertProps = HTMLAttributes<HTMLDivElement> & {
    tipe: Tipe;
};

const GAYA_TIPE: Record<Tipe, string> = {
    info: "border-brand bg-brand/10 text-brand hover:bg-brand/15",
    sukses: "border-success bg-success/10 text-success hover:bg-success/15",
    bahaya: "border-danger bg-danger/10 text-danger hover:bg-danger/15",
};

export function Alert({ tipe, className, children, ...rest }: AlertProps) {
    return (
        <div
            role={tipe === "bahaya" ? "alert" : "status"}
            className={cn(
                "mb-2 rounded-md border px-4 py-3 text-sm",
                "transition-all duration-200 ease-out hover:shadow-sm",
                GAYA_TIPE[tipe],
                className,
            )}
            {...rest}
        >
            {children}
        </div>
    );
}