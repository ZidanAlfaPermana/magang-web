import type { ReactNode } from "react";

interface KartuProps {
    judul: string;
    children: ReactNode;
}

export function Kartu({ judul, children }: KartuProps) {
    return (
        <section className="bg-white dark:bg-slate-800 rounded-[var(--jari-jari)] p-4 mb-4 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
            <h2 className="m-0 mb-3 text-[1.1rem]">{judul}</h2>
            <div>{children}</div>
        </section>
    );
}