import type { FilterMentor } from "../api/kunci";
import type { StatusReview } from "../api/types";
import { bacaNomorPositif } from "../utils/url";

export type SortJurnal = "createdAt" | "statusReview";
export type Arah = "asc" | "desc";

export const SORT_JURNAL: ReadonlyArray<SortJurnal> = ["createdAt", "statusReview"];
export const ARAH: ReadonlyArray<Arah> = ["asc", "desc"];
export const STATUS_REVIEW: ReadonlyArray<StatusReview> = ["belum", "sudah"];

export interface ParamJurnal {
    halaman: number;
    urut: SortJurnal;
    arah: Arah;
    status?: StatusReview;
    dari?: string;
    sampai?: string;
}

function anggota<T extends string>(daftar: readonly T[], nilai: string | null): nilai is T {
    return nilai !== null && daftar.some((item) => item === nilai);
}

function tanggalValid(nilai: string | null): string | undefined {
    if (!nilai || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return undefined;
    const d = new Date(`${nilai}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime())) return undefined;
    return d.toISOString().startsWith(nilai) ? nilai : undefined;
}

export function bacaParamJurnal(p: URLSearchParams): ParamJurnal {
    const urut = p.get("urut");
    const arah = p.get("arah");
    const status = p.get("status");

    return {
        halaman: bacaNomorPositif(p.get("halaman")) ?? 1,
        urut: anggota(SORT_JURNAL, urut) ? urut : "createdAt",
        arah: anggota(ARAH, arah) ? arah : "desc",
        status: anggota(STATUS_REVIEW, status) ? status : undefined,
        dari: tanggalValid(p.get("dari")),
        sampai: tanggalValid(p.get("sampai")),
    };
}

type Perubahan = Partial<
    Record<"halaman" | "urut" | "arah" | "status" | "dari" | "sampai", string | undefined>
>;

export function ubahParam(
    lama: URLSearchParams,
    perubahan: Perubahan,
    opsi: { resetHalaman?: boolean } = {}
): URLSearchParams {
    const baru = new URLSearchParams(lama);
    for (const [kunci, nilai] of Object.entries(perubahan)) {
        if (nilai === undefined || nilai === "") {
            baru.delete(kunci);
        } else {
            baru.set(kunci, nilai);
        }
    }
    if (opsi.resetHalaman) baru.delete("halaman");
    return baru;
}

export function keFilterApi(p: ParamJurnal): FilterMentor {
    return {
        page: p.halaman,
        sortBy: p.urut,
        order: p.arah === "asc" ? "ASC" : "DESC",
        statusReview: p.status,
        from: p.dari,
        to: p.sampai,
    };
}