// src/components/AppShell.tsx
import { useId, useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import {useAuth} from "../../auth/useAuth.ts";
import {cn} from "../../utils/cn.ts";
import {Button} from "./Button.tsx";

const MENU = [
    { ke: "/jurnal", label: "Jurnal Saya" },
    { ke: "/mentor", label: "Review Mentor" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
    const [terbuka, setTerbuka] = useState(false);
    const idMenu = useId();
    const { keluar } = useAuth();

    return (
        <div className="min-h-dvh bg-slate-50 text-slate-900">
            {/* Tautan lompat: terlihat hanya saat difokus keyboard */}
            <a
                href="#konten"
                className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow focus:outline-2 focus:outline-brand"
            >
                Lompat ke konten
            </a>

            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3">
                    <span className="font-semibold text-brand">Jurnal Magang</span>

                    <button
                        type="button"
                        className="rounded p-2 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        aria-expanded={terbuka}
                        aria-controls={idMenu}
                        onClick={() => setTerbuka((t) => !t)}
                    >
                        <span className="sr-only">{terbuka ? "Tutup menu" : "Buka menu"}</span>
                        <span aria-hidden="true">{terbuka ? "✕" : "☰"}</span>
                    </button>

                    <nav
                        id={idMenu}
                        aria-label="Utama"
                        className={cn(
                            "w-full flex-col gap-1 border-t border-slate-100 pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-4 md:border-t-0 md:pt-0",
                            terbuka ? "flex" : "hidden",
                        )}
                    >
                        {MENU.map((m) => (
                            <NavLink
                                key={m.ke}
                                to={m.ke}
                                onClick={() => setTerbuka(false)}
                                className={({ isActive }) =>
                                    cn(
                                        "rounded px-3 py-2 text-sm transition-colors hover:bg-brand-50",
                                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                        isActive && "font-semibold text-brand",
                                    )
                                }
                            >
                                {m.label}
                            </NavLink>
                        ))}

                        <Button
                            variant="polos"
                            className="justify-start md:justify-center"
                            onClick={() => {
                                setTerbuka(false);
                                void keluar();
                            }}
                        >
                            Keluar
                        </Button>
                    </nav>
                </div>
            </header>

            <main id="konten" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-6 focus:outline-none">
                {children}
            </main>
        </div>
    );
}