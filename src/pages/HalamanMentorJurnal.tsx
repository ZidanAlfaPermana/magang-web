import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { FilterJurnal } from "../components/jurnal/FilterJurnal";
import type { PilihanFilter } from "../components/jurnal/FilterJurnal";
import { PanelMentor } from "../components/jurnal/PanelMentor";
import { Kartu } from "../components/ui/Kartu";
import { bacaParamJurnal, ubahParam } from "../lib/paramJurnal";
import type { SortJurnal } from "../lib/paramJurnal";

export function HalamanMentorJurnal() {
    const [params, setParams] = useSearchParams();
    const param = useMemo(() => bacaParamJurnal(params), [params]);

    function ubahStatus(pilihan: PilihanFilter) {
        setParams((lama) =>
            ubahParam(lama, { status: pilihan === "semua" ? undefined : pilihan }, { resetHalaman: true })
        );
    }

    function ubahTanggal(kunci: "dari" | "sampai", nilai: string) {
        const perubahan = kunci === "dari" ? { dari: nilai } : { sampai: nilai };
        setParams((lama) => ubahParam(lama, perubahan, { resetHalaman: true }), { replace: true });
    }

    function hapusFilter() {
        setParams((lama) =>
            ubahParam(lama, { status: undefined, dari: undefined, sampai: undefined }, { resetHalaman: true })
        );
    }

    function urutKe(kolom: SortJurnal) {
        const arahBaru = param.urut === kolom ? (param.arah === "asc" ? "desc" : "asc") : "desc";
        setParams((lama) => ubahParam(lama, { urut: kolom, arah: arahBaru }, { resetHalaman: true }));
    }

    function keHalaman(halaman: number) {
        setParams((lama) => ubahParam(lama, { halaman: halaman === 1 ? undefined : String(halaman) }));
    }

    return (
        <Kartu judul="Panel Mentor">
            <div className="mb-4 flex flex-wrap items-end gap-4">
                <FilterJurnal nilai={param.status ?? "semua"} onUbah={ubahStatus} />
                <label className="flex flex-col gap-1 text-sm">
                    Dari tanggal
                    <input
                        type="date"
                        value={param.dari ?? ""}
                        max={param.sampai}
                        onChange={(e) => ubahTanggal("dari", e.target.value)}
                        className="rounded border px-2 py-1"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    Sampai tanggal
                    <input
                        type="date"
                        value={param.sampai ?? ""}
                        min={param.dari}
                        onChange={(e) => ubahTanggal("sampai", e.target.value)}
                        className="rounded border px-2 py-1"
                    />
                </label>
            </div>
            <PanelMentor
                param={param}
                onUrut={urutKe}
                onUbahHalaman={keHalaman}
                onHapusFilter={hapusFilter}
            />
        </Kartu>
    );
}