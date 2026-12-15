import { useState } from "react";
import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import { cn } from "../../utils/cn";
import { formatTanggal } from "../../utils/format";
import { Button } from "../ui/Button";
import { LencanaStatus } from "./LencanaStatus.tsx";

interface JurnalCardProps {
    jurnal: Jurnal;
    denganTautan?: boolean;
}

const classTautan = cn(
    "text-[var(--warna-utama)] hover:underline rounded",
    "dark:text-blue-300",
    "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--warna-utama)] dark:focus-visible:outline-blue-300",
);

export function JurnalCard({ jurnal, denganTautan = false }: JurnalCardProps) {
    const [terbuka, setTerbuka] = useState(false);
    const lampiran = jurnal.lampiran ?? [];
    const adaDetail = Boolean(jurnal.hambatan) || lampiran.length > 0;

    return (
        <article className="rounded-[var(--jari-jari)] border border-gray-200 bg-white px-4 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <header className="mb-2 flex items-center justify-between gap-2">
                <time
                    dateTime={jurnal.createdAt}
                    className="text-sm text-slate-600 dark:text-slate-300"
                >
                    {formatTanggal(jurnal.createdAt)}
                </time>
                <LencanaStatus status={jurnal.statusReview} />
            </header>

            <p className="mb-2 font-semibold [overflow-wrap:anywhere]">
                {jurnal.kegiatan}
            </p>

            {denganTautan && (
                <p className="mt-2 text-[0.9rem] [overflow-wrap:anywhere]">
                    <Link
                        to={`/jurnal/${jurnal.id}`}
                        aria-label={`Lihat detail jurnal: ${jurnal.kegiatan}`}
                        className={classTautan}
                    >
                        Lihat detail
                    </Link>
                </p>
            )}

            {jurnal.catatan && (
                <p className="my-1 text-slate-700 dark:text-slate-300 [overflow-wrap:anywhere]">
                    Catatan mentor: {jurnal.catatan}
                </p>
            )}

            {adaDetail && (
                <Button
                    variant="polos"
                    aria-expanded={terbuka}
                    onClick={() => setTerbuka((t) => !t)}
                >
                    {terbuka ? "Sembunyikan detail" : "Tampilkan detail"}
                </Button>
            )}

            {terbuka && (
                <div className="mt-2 space-y-1">
                    {jurnal.hambatan && (
                        <p className="my-1 text-slate-700 dark:text-slate-300 [overflow-wrap:anywhere]">
                            Hambatan: {jurnal.hambatan}
                        </p>
                    )}
                    {lampiran.length > 0 && (
                        <ul className="list-disc space-y-1 pl-5 text-sm">
                            {lampiran.map((l) => (
                                <li key={l.url} className="[overflow-wrap:anywhere]">
                                    <a
                                        href={l.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={classTautan}
                                    >
                                        {l.keterangan ?? l.url}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            {jurnal.linkCommit && (
                <p className="mt-2 text-[0.9rem] [overflow-wrap:anywhere]">
                    <a
                        href={jurnal.linkCommit}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={classTautan}
                    >
                        Lihat commit
                    </a>
                </p>
            )}
        </article>
    );
}