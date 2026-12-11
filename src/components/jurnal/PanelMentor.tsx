import { Fragment, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { jurnalMentorOptions, useJurnalMentor } from "../../hooks/jurnal";
import { keFilterApi } from "../../lib/paramJurnal";
import type { ParamJurnal, SortJurnal } from "../../lib/paramJurnal";
import { formatTanggal } from "../../utils/format";
import { Alert } from "../ui/Alert";
import { NavigasiHalaman } from "../ui/NavigasiHalaman";
import { KepalaUrut } from "./KepalaUrut";
import { PanelReview } from "./PanelReview";
import { StatusBadge } from "./StatusBadge";
import { Button } from "../ui/Button";

interface PanelMentorProps {
    param: ParamJurnal;
    onUrut: (kolom: SortJurnal) => void;
    onUbahHalaman: (halaman: number) => void;
}

export function PanelMentor({ param, onUrut, onUbahHalaman }: PanelMentorProps) {
    const filter = useMemo(() => keFilterApi(param), [param]);
    const query = useJurnalMentor(filter);
    const queryClient = useQueryClient();
    const [direview, setDireview] = useState<number | null>(null);

    const adaBerikutnya = query.data?.meta.hasNext;

    useEffect(() => {
        if (adaBerikutnya) {
            queryClient.prefetchQuery(jurnalMentorOptions({ ...filter, page: filter.page + 1 }));
        }
    }, [adaBerikutnya, filter, queryClient]);

    switch (query.status) {
        case "pending":
            return <p role="status">Memuat jurnal...</p>;

        case "error": {
            const { error } = query;
            const laporan = kodeLaporan(error);
            return (
                <Alert tipe="bahaya">
                    <p>{pesanUntukPengguna(error)}</p>
                    {laporan && <p>{laporan}</p>}
                    {error.kode !== "FORBIDDEN" && (
                        <Button onClick={() => query.refetch()}>Coba lagi</Button>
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
                            <Button onClick={() => onUbahHalaman(1)}>Ke halaman pertama</Button>
                        </>
                    );
                }
                return <p>Tidak ada jurnal yang cocok dengan filter ini.</p>;
            }

            return (
                <>
                    {query.isFetching && (
                        <p role="status" className="text-sm text-slate-500">
                            Memperbarui...
                        </p>
                    )}
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <caption className="sr-only">Daftar jurnal peserta</caption>
                            <thead className="border-b bg-slate-100">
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
                            <tbody>
                            {daftar.map((j) => (
                                <Fragment key={j.id}>
                                    <tr className="border-b align-top">
                                        <td className="whitespace-nowrap px-3 py-2">
                                            {formatTanggal(j.createdAt)}
                                        </td>
                                        <td className="px-3 py-2">Peserta nomor {j.pesertaId}</td>
                                        <td className="break-words px-3 py-2">
                                            <Link to={`/jurnal/${j.id}`} className="text-brand hover:underline">
                                                {j.kegiatan}
                                            </Link>
                                        </td>
                                        <td className="px-3 py-2">
                                            <StatusBadge status={j.statusReview} />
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
                                                <PanelReview
                                                    jurnal={j}
                                                    onSimpan={() => setDireview(null)}
                                                    onBatal={() => setDireview(null)}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                            </tbody>
                        </table>
                    </div>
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