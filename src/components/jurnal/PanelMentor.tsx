import { Fragment, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { jurnalMentorOptions, useJurnalMentor } from "../../hooks/jurnal";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { keFilterApi } from "../../lib/paramJurnal";
import type { ParamJurnal, SortJurnal } from "../../lib/paramJurnal";
import { formatTanggal } from "../../utils/format";
import { Alert } from "../ui/Alert";
import { BarisSkeleton } from "../ui/BarisSkeleton";
import { KartuSkeleton } from "../ui/KartuSkeleton";
import { KeadaanKosong } from "../ui/KeadaanKosong";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { KepalaUrut } from "./KepalaUrut";
import { LencanaStatus } from "./LencanaStatus";
import { PanelReview } from "./PanelReview";
import {Button} from "../ui/Button.tsx";

interface PanelMentorProps {
    param: ParamJurnal;
    onUrut: (kolom: SortJurnal) => void;
    onUbahHalaman: (halaman: number) => void;
    onHapusFilter: () => void;
}

export function PanelMentor({ param, onUrut, onUbahHalaman, onHapusFilter }: PanelMentorProps) {
    const filter = useMemo(() => keFilterApi(param), [param]);
    const query = useJurnalMentor(filter);
    const queryClient = useQueryClient();
    const lebar = useMediaQuery("(min-width: 768px)");
    const [direview, setDireview] = useState<number | null>(null);

    const adaFilter =
        param.status !== undefined || param.dari !== undefined || param.sampai !== undefined;
    const adaBerikutnya = query.data?.meta.hasNext;

    useEffect(() => {
        if (adaBerikutnya) {
            queryClient.prefetchQuery(jurnalMentorOptions({ ...filter, page: filter.page + 1 }));
        }
    }, [adaBerikutnya, filter, queryClient]);

    const kepalaTabel = (
        <thead className="border-b bg-slate-100 dark:bg-gray-700">
        <tr>
            <KepalaUrut
                label="Tanggal"
                aktif={param.urut === "createdAt"}
                arah={param.arah}
                onUrut={() => onUrut("createdAt")}
            />
            <th scope="col" className="px-3 py-2 text-left">Peserta</th>
            <th scope="col" className="px-3 py-2 text-left">Kegiatan</th>
            <KepalaUrut
                label="Status"
                aktif={param.urut === "statusReview"}
                arah={param.arah}
                onUrut={() => onUrut("statusReview")}
            />
            <th scope="col" className="px-3 py-2 text-left">
                <span className="sr-only">Aksi</span>
            </th>
        </tr>
        </thead>
    );

    function panelReview(j: Jurnal) {
        return (
            <PanelReview
                jurnal={j}
                onBerhasil={() => setDireview(null)}
                onBatal={() => setDireview(null)}
            />
        );
    }

    switch (query.status) {
        case "pending":
            return (
                <>
                    <p role="status" className="sr-only">
                        Memuat jurnal...
                    </p>
                    {query.fetchStatus === "paused" && <p role="status">Menunggu koneksi...</p>}
                    {lebar ? (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <caption className="sr-only">Daftar jurnal peserta</caption>
                                {kepalaTabel}
                                <tbody>
                                <BarisSkeleton kolom={5} />
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <KartuSkeleton />
                    )}
                </>
            );

        case "error": {
            const { error } = query;
            const laporan = kodeLaporan(error);
            return (
                <Alert tipe="bahaya">
                    <p className="mb-1">{pesanUntukPengguna(error)}</p>
                    {laporan && <p className="mb-1">{laporan}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                        {error.kode !== "FORBIDDEN" && (
                            <Button onClick={() => query.refetch()}>Coba lagi</Button>
                        )}
                        <Link
                            to="/jurnal"
                            className="inline-flex min-h-[44px] items-center rounded px-2 py-1 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                        >
                            Kembali ke jurnal saya
                        </Link>
                    </div>
                </Alert>
            );
        }

        case "success": {
            const { daftar, meta } = query.data;

            if (daftar.length === 0) {
                if (meta.page > 1) {
                    return (
                        <KeadaanKosong judul={`Halaman ${meta.page} tidak memiliki jurnal`}>
                            <Button onClick={() => onUbahHalaman(1)}>Ke halaman pertama</Button>
                        </KeadaanKosong>
                    );
                }
                if (adaFilter) {
                    return (
                        <KeadaanKosong judul="Tidak ada jurnal yang cocok">
                            <p className={"text-gray-500 dark:text-gray-300"}>Coba ubah atau hapus filter yang dipilih.</p>
                            <div className="mt-3">
                                <Button onClick={onHapusFilter}>Hapus filter</Button>
                            </div>
                        </KeadaanKosong>
                    );
                }
                return (
                    <KeadaanKosong judul="Belum ada jurnal">
                        Jurnal peserta akan muncul di sini setelah mereka menulisnya.
                    </KeadaanKosong>
                );
            }

            return (
                <>
                    {query.isFetching && (
                        <p role="status" className="text-sm text-slate-500">
                            Memperbarui...
                        </p>
                    )}
                    {lebar ? (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <caption className="sr-only">Daftar jurnal peserta</caption>
                                {kepalaTabel}
                                <tbody>
                                {daftar.map((j) => (
                                    <Fragment key={j.id}>
                                        <tr className="border-b align-top">
                                            <td className="whitespace-nowrap px-3 py-2">
                                                {formatTanggal(j.createdAt)}
                                            </td>
                                            <td className="px-3 py-2">Peserta nomor {j.pesertaId}</td>
                                            <td className="break-words px-3 py-2">
                                                <Link to={`/jurnal/${j.id}`} className="text-brand hover:underline dark:text-blue-300">
                                                    {j.kegiatan}
                                                </Link>
                                            </td>
                                            <td className="px-3 py-2">
                                                <LencanaStatus status={j.statusReview} />
                                            </td>
                                            <td className="px-3 py-2">
                                                <Button
                                                    aria-label={`Review jurnal: ${j.kegiatan}`}
                                                    onClick={() => setDireview(j.id)}
                                                >
                                                    Review
                                                </Button>
                                            </td>
                                        </tr>
                                        {direview === j.id && (
                                            <tr className="border-b bg-slate-50">
                                                <td colSpan={5} className="px-3 py-3">
                                                    {panelReview(j)}
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {daftar.map((j) => (
                                <li key={j.id} className="rounded-lg border bg-white dark:bg-gray-700 p-4">
                                    <p className="break-words font-medium">
                                        <Link to={`/jurnal/${j.id}`} className="text-brand hover:underline dark:text-blue-300">
                                            {j.kegiatan}
                                        </Link>
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600 dark:text-white">
                                        {formatTanggal(j.createdAt)} · Peserta nomor {j.pesertaId}
                                    </p>
                                    <LencanaStatus status={j.statusReview} className="mt-2" />
                                    <div className="mt-3">
                                        {direview === j.id ? (
                                            panelReview(j)
                                        ) : (
                                            <Button
                                                aria-label={`Review jurnal: ${j.kegiatan}`}
                                                onClick={() => setDireview(j.id)}
                                            >
                                                Review
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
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