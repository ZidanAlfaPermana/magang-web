import { useEffect } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { jurnalSayaOptions, useJurnalSaya } from "../../hooks/jurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kartu } from "../ui/Kartu";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { DaftarJurnal } from "./DaftarJurnal";
import {KartuSkeleton} from "../ui/KartuSkeleton.tsx";
import { KeadaanKosong } from "../ui/KeadaanKosong.tsx";

interface JurnalSayaProps {
    halaman: number;
    onUbahHalaman: (halaman: number) => void;
}

export function JurnalSaya({ halaman, onUbahHalaman }: JurnalSayaProps) {
    const query = useJurnalSaya(halaman);
    const queryClient = useQueryClient();

    const adaBerikutnya = query.data?.meta.hasNext;

    useEffect(() => {
        if (adaBerikutnya) {
            queryClient.prefetchQuery(jurnalSayaOptions(halaman + 1));
        }
    }, [adaBerikutnya, halaman, queryClient]);

    function isiDaftar() {
        switch (query.status) {
            case "pending":
                return (
                    <>
                        <p role="status" className="sr-only">
                            Memuat jurnal...
                        </p>
                        <KartuSkeleton />
                    </>
                );

            case "error": {
                const laporan = kodeLaporan(query.error);
                return (
                    <Alert tipe="bahaya">
                        <p>{pesanUntukPengguna(query.error)}</p>
                        {laporan && <p>{laporan}</p>}
                        <Button onClick={() => query.refetch()}>
                            Coba lagi
                        </Button>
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
                                <Button onClick={() => onUbahHalaman(1)}>
                                    Ke halaman pertama
                                </Button>
                            </>
                        );
                    }
                    return (
                        <KeadaanKosong judul="Belum ada jurnal">
                            <p className={"text-dark-800 dark:text-white"}>Tulis jurnal pertamamu hari ini.</p>
                            <p className="mt-2">
                                <Link to="/jurnal/baru" className="text-brand hover:underline dark:text-blue-300">
                                    Tulis jurnal
                                </Link>
                            </p>
                        </KeadaanKosong>
                    );
                }

                return (
                    <>
                        {query.isFetching && <p role="status">Memperbarui...</p>}
                        <DaftarJurnal jurnal={daftar} />
                        <NavigasiHalaman
                            meta={meta}
                            onUbah={onUbahHalaman}
                            tunggu={query.isPlaceholderData}
                        />
                    </>
                );
            }
        }
    }

    return (
        <Kartu judul="Jurnal Saya">
            <p>
                <Link to="/jurnal/baru" className="text-brand hover:underline dark:text-blue-300">
                    Tulis jurnal baru
                </Link>
            </p>
            {query.fetchStatus === "paused" && <p role="status">Menunggu koneksi...</p>}
            {isiDaftar()}
        </Kartu>
    );
}