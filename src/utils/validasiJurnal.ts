import type { StatusReview } from "../api/types";

export interface FormReviewState {
    status: StatusReview;
    catatan: string;
}

export interface FormReviewState {
    status: StatusReview;
    catatan: string;
}

export type FormReviewErrors = Partial<Record<keyof FormReviewState, string>>;

export function validasiReview(nilai: FormReviewState): FormReviewErrors {
    const errors: FormReviewErrors = {};

    if (nilai.status === "sudah" && nilai.catatan.trim().length < 5) {
        errors.catatan = "Catatan wajib diisi minimal 5 karakter saat jurnal ditandai sudah direview";
    }

    return errors;
}

export interface FormJurnalState {
    kegiatan: string;
    hambatan: string;
    linkCommit: string;
}

export type FormJurnalErrors = Partial<Record<keyof FormJurnalState, string>>;

function urlValid(teks: string): boolean {
    try {
        const url = new URL(teks);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export function validasiFormJurnal(nilai: FormJurnalState): FormJurnalErrors {
    const errors: FormJurnalErrors = {};
    const kegiatan = nilai.kegiatan.trim();
    const link = nilai.linkCommit.trim();
    const rencana = nilai.rencanaBesok.trim();

    if (kegiatan.length < 10) {
        errors.kegiatan = "Kegiatan minimal 10 karakter";
    } else if (kegiatan.length > 2000) {
        errors.kegiatan = "Kegiatan maksimal 2000 karakter";
    }

    if (rencana.length < 5) {
        errors.rencanaBesok = "Rencana besok minimal 5 karakter";
    } else if (rencana.length > 2000) {
        errors.rencanaBesok = "Rencana besok maksimal 2000 karakter";
    }

    if (nilai.hambatan.trim().length > 2000) {
        errors.hambatan = "Hambatan maksimal 2000 karakter";
    }

    if (link !== "" && !urlValid(link)) {
        errors.linkCommit = "Link commit harus berupa URL yang valid";
    }

    return errors;
}

export interface FormJurnalState {
    kegiatan: string;
    rencanaBesok: string;
    hambatan: string;
    linkCommit: string;
}