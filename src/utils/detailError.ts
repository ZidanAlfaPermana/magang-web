import type { FieldError } from "../api/types";
import type { FormJurnalErrors, FormJurnalState } from "./validasiJurnal";
import type { ApiError } from "../api/errors";
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";

export function ringkasGagal<K extends string>(
    error: ApiError,
    dikenal: readonly K[]
): { kolom: Partial<Record<K, string>>; umum: string[]; laporan: string | null } {
    if (error.kode !== "VALIDATION_ERROR") {
        return { kolom: {}, umum: [pesanUntukPengguna(error)], laporan: kodeLaporan(error) };
    }

    const { kolom, umum } = petakanDetail(error.detail, dikenal);
    if (Object.keys(kolom).length === 0 && umum.length === 0) {
        return { kolom, umum: [pesanUntukPengguna(error)], laporan: kodeLaporan(error) };
    }

    return { kolom, umum: umum.length > 0 ? [pesanUntukPengguna(error), ...umum] : [], laporan: null };
}

function adalahKolom<K extends string>(dikenal: readonly K[], field: string): field is K {
    return dikenal.some((k) => k === field);
}

export function petakanDetail<K extends string>(
    detail: readonly FieldError[],
    dikenal: readonly K[]
): { kolom: Partial<Record<K, string>>; umum: string[] } {
    const kolom: Partial<Record<K, string>> = {};
    const umum: string[] = [];

    for (const d of detail) {
        if (adalahKolom(dikenal, d.field)) {
            kolom[d.field] = d.pesan;
        } else {
            umum.push(`${d.field}: ${d.pesan}`);
        }
    }

    return { kolom, umum };
}

const KOLOM_JURNAL: ReadonlyArray<keyof FormJurnalState> = [
    "kegiatan",
    "hambatan",
    "rencanaBesok",
    "linkCommit",
];

export function detailKeErrors(detail: readonly FieldError[]): {
    kolom: FormJurnalErrors;
    umum: string[];
} {
    return petakanDetail(detail, KOLOM_JURNAL);
}