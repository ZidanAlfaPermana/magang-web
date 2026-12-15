import type { ReactNode } from "react";

interface KeadaanKosongProps {
    judul: string;
    children?: ReactNode;
}

export function KeadaanKosong({ judul, children }: KeadaanKosongProps) {
    return (
        <div className="rounded-lg border border-gray-300 dark:border-gray-200 border-dashed p-8 text-center bg-gray-100 dark:bg-gray-700">
            <p className="font-medium">{judul}</p>
            {children && <div className="mt-2 text-sm text-slate-600">{children}</div>}
        </div>
    );
}