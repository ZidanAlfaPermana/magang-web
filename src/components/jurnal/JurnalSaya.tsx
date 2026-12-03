import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { kunciJurnal } from "../../api/kunci";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { jurnalSayaOptions, useJurnalSaya } from "../../hooks/jurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kartu } from "../ui/Kartu";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { DaftarJurnal } from "./DaftarJurnal";
import { FormJurnal } from "./FormJurnal";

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

    function setelahTambah() {
        onUbahHalaman(1);
        queryClient.invalidateQueries({ queryKey: kunciJurnal.semua() });
    }

    function isiDaftar() {
        switch (query.status) {
            case "pending":
                return <p role="status">Memuat jurnal...</p>;

            case "error": {
                const laporan = kodeLaporan(query.error);
                return (
                    <Alert tipe="bahaya">
                        <p>{pesanUntukPengguna(query.error)}</p>
                        {laporan && <p>{laporan}</p>}
                        <Button ukuran="sm" onClick={() => query.refetch()}>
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
                                <Button ukuran="sm" onClick={() => onUbahHalaman(1)}>
                                    Ke halaman pertama
                                </Button>
                            </>
                        );
                    }
                    return <p>Belum ada jurnal. Tulis jurnal pertamamu!</p>;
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
        <>
            <Kartu judul="Tulis Jurnal">
                <FormJurnal onBerhasil={setelahTambah} />
            </Kartu>
            <Kartu judul="Jurnal Saya">{isiDaftar()}</Kartu>
        </>
    );
}