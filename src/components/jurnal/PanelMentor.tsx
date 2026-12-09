import { Link } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { StatusReview } from "../../api/types";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { FilterJurnal } from "./FilterJurnal";
import type { PilihanFilter } from "./FilterJurnal";
import { JurnalCard } from "./JurnalCard";
import styles from "./DaftarJurnal.module.css";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { jurnalMentorOptions, useJurnalMentor } from "../../hooks/jurnal";
import {PanelReview} from "./PanelReview.tsx";

interface PanelMentorProps {
    halaman: number;
    status: StatusReview | undefined;
    onUbahHalaman: (halaman: number) => void;
    onUbahStatus: (pilihan: PilihanFilter) => void;
}

export function PanelMentor({ halaman, status, onUbahHalaman, onUbahStatus }: PanelMentorProps) {
    const query = useJurnalMentor({ halaman, status });
    const queryClient = useQueryClient();
    const adaBerikutnya = query.data?.meta.hasNext;

    useEffect(() => {
        if (adaBerikutnya) {
            queryClient.prefetchQuery(jurnalMentorOptions({ halaman: halaman + 1, status }));
        }
    }, [adaBerikutnya, halaman, status, queryClient]);
    const [direview, setDireview] = useState<number | null>(null);

    function setelahReview() {
        setDireview(null);
    }

    function isiDaftar() {
        switch (query.status) {
            case "pending":
                return <p role="status">Memuat jurnal...</p>;

            case "error": {
                const { error } = query;
                const laporan = kodeLaporan(error);
                const bisaDicoba = error.kode !== "FORBIDDEN";
                return (
                    <Alert tipe="bahaya">
                        <p>{pesanUntukPengguna(error)}</p>
                        {laporan && <p>{laporan}</p>}
                        {bisaDicoba && (
                            <Button ukuran="sm" onClick={() => query.refetch()}>
                                Coba lagi
                            </Button>
                        )}
                        <p>
                            <Link to="/jurnal">Kembali ke jurnal saya</Link>
                        </p>
                    </Alert>
                );
            }

            case "success": {
                const { daftar, meta } = query.data;

                if (daftar.length === 0) {
                    if (meta.page > 1) {
                        return (
                            <>
                                <p>Halaman {meta.page} tidak memiliki jurnal.</p>
                                <Button ukuran="sm" onClick={() => onUbahHalaman(1)}>
                                    Ke halaman pertama
                                </Button>
                            </>
                        );
                    }
                    if (status !== undefined) {
                        const nama = status === "belum" ? "belum direview" : "sudah direview";
                        return <p>Tidak ada jurnal yang {nama}.</p>;
                    }
                    return <p>Belum ada jurnal.</p>;
                }

                return (
                    <>
                        {query.isFetching && <p role="status">Memperbarui...</p>}
                        <ul className={styles.daftar}>
                            {daftar.map((j) => (
                                <li key={j.id}>
                                    <p>Peserta nomor {j.pesertaId}</p>
                                    <JurnalCard jurnal={j} />
                                    {direview === j.id ? (
                                        <PanelReview
                                            jurnal={j}
                                            onSimpan={setelahReview}
                                            onBatal={() => setDireview(null)}
                                        />
                                    ) : (
                                        <Button
                                            ukuran="sm"
                                            variant="secondary"
                                            aria-label={`Review jurnal: ${j.kegiatan}`}
                                            onClick={() => setDireview(j.id)}
                                        >
                                            Review
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <NavigasiHalaman meta={meta} onUbah={onUbahHalaman} tunggu={query.isPlaceholderData} />
                    </>
                );
            }
        }
    }

    return (
        <>
            <FilterJurnal nilai={status ?? "semua"} onUbah={onUbahStatus} />
            {isiDaftar()}
        </>
    );
}