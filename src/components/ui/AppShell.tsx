// src/components/AppShell.tsx
import { useId, useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import {useAuth} from "../../auth/useAuth.ts";
import {cn} from "../../utils/cn.ts";
import {Button} from "./Button.tsx";
import { PilihTema } from "../layout/PilihTema.tsx";
import type { Peran } from "../../auth/context.ts";

interface ItemMenu {
    ke: string;
    label: string;
    khusus?: Peran;
}

const MENU: ReadonlyArray<ItemMenu> = [
    { ke: "/jurnal", label: "Jurnal Saya" },
    { ke: "/profil", label: "Profil" },
    { ke: "/mentor/jurnal", label: "Review Mentor", khusus: "mentor" },
];

export function AppShell({ children }: { children: ReactNode }) {
    const [terbuka, setTerbuka] = useState(false);
    const idMenu = useId();
    const { auth, keluar } = useAuth();

    const peran = auth.status === "masuk" ? auth.pengguna.role : undefined;
    const menuTampil = MENU.filter((m) => m.khusus === undefined || m.khusus === peran);

    async function keluarDariAkun() {
        setTerbuka(false);
        await keluar();
    }

    return (
        <div className="bg-white dark:border-slate-600 dark:bg-slate-800">
            <a
                href="#konten"
                className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2 dark:focus:bg-slate-800"
            >
                Lompat ke konten
            </a>
            <header className="border-b border-slate-200 bg-white dark:bg-slate-800">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3">
                    <span className="font-semibold text-brand dark:text-blue-400">Jurnal Magang</span>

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
                        {menuTampil.map((m) => (
                            <NavLink
                                key={m.ke}
                                to={m.ke}
                                onClick={() => setTerbuka(false)}
                                className={({ isActive }) =>
                                    cn(
                                        "rounded px-3 py-2 text-sm transition-colors hover:bg-brand-50 hover:text-gray-800",
                                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                        isActive && "font-semibold text-brand dark:text-blue-300",
                                    )
                                }
                            >
                                {m.label}
                            </NavLink>
                        ))}

                        <PilihTema />

                        <Button
                            variant="polos"
                            className="justify-start md:justify-center"
                            onClick={() => void keluarDariAkun()}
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