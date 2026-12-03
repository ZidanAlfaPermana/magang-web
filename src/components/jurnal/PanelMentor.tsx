import { useState } from "react";
import { Link } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { StatusReview } from "../../api/types";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { FilterJurnal } from "./FilterJurnal";
import type { PilihanFilter } from "./FilterJurnal";
import { FormReview } from "./FormReview";
import { JurnalCard } from "./JurnalCard";
import styles from "./DaftarJurnal.module.css";
import { useQueryClient } from "@tanstack/react-query";
import { kunciJurnal } from "../../api/kunci";
import { useJurnalMentor } from "../../hooks/jurnal";

interface PanelMentorProps {
    halaman: number;
    status: StatusReview | undefined;
    onUbahHalaman: (halaman: number) => void;
    onUbahStatus: (pilihan: PilihanFilter) => void;
}

export function PanelMentor({ halaman, status, onUbahHalaman, onUbahStatus }: PanelMentorProps) {
    const query = useJurnalMentor({ halaman, status });
    const queryClient = useQueryClient();
    const [direview, setDireview] = useState<number | null>(null);

    function setelahReview() {
        setDireview(null);
        queryClient.invalidateQueries({ queryKey: kunciJurnal.semua() });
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
                        <ul className={styles.daftar}>
                            {daftar.map((j) => (
                                <li key={j.id}>
                                    <p>Peserta nomor {j.pesertaId}</p>
                                    <JurnalCard jurnal={j} />
                                    {direview === j.id ? (
                                        <FormReview
                                            jurnal={j}
                                            onBerhasil={setelahReview}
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