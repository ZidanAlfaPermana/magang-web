import type { StatusReview } from "./types";

export interface FilterMentor {
    page: number;
    sortBy: "createdAt" | "statusReview";
    order: "ASC" | "DESC";
    statusReview?: StatusReview;
    from?: string;
    to?: string;
}

export const kunciJurnal = {
    semua: (): readonly ["jurnal"] => ["jurnal"],
    saya: (halaman: number): readonly ["jurnal", "saya", { halaman: number }] => [
        "jurnal",
        "saya",
        { halaman },
    ],
    mentor: (filter: FilterMentor): readonly ["jurnal", "mentor", FilterMentor] => [
        "jurnal",
        "mentor",
        filter,
    ],
    detail: (id: number | null): readonly ["jurnal", "detail", number | null] => [
        "jurnal",
        "detail",
        id,
    ],
    sayaSemua: (): readonly ["jurnal", "saya"] => ["jurnal", "saya"],
    mentorSemua: (): readonly ["jurnal", "mentor"] => ["jurnal", "mentor"],
};