import { http, HttpResponse } from "msw";
import { BASE_URL } from "../config/api";
import type { Jurnal, PaginationMeta, Peserta } from "../api/types";

export const API = new URL(BASE_URL, window.location.origin).href.replace(/\/$/, "");

export function buatJurnal(sisa: Partial<Jurnal> = {}): Jurnal {
    return {
        id: 1,
        pesertaId: 3,
        kegiatan: "Belajar Vitest",
        rencanaBesok: "Menulis tes untuk halaman mentor",
        statusReview: "belum",
        createdAt: "2026-03-02T08:00:00.000Z",
        ...sisa,
    };
}

export function buatPeserta(sisa: Partial<Peserta> = {}): Peserta {
    return {
        id: 3,
        nama: "Peserta Uji",
        sekolah: "SMK 5 Malang",
        email: "peserta@contoh.id",
        fase: 1,
        status: "aktif",
        role: "peserta",
        createdAt: "2026-01-05T08:00:00.000Z",
        ...sisa,
    };
}

export function buatMeta(sisa: Partial<PaginationMeta> = {}): PaginationMeta {
    return {
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
        ...sisa,
    };
}

export function responsSukses<T>(data: T) {
    return { sukses: true, pesan: "Berhasil", data };
}

export function responsDaftar(daftar: Jurnal[], meta: Partial<PaginationMeta> = {}) {
    return {
        sukses: true,
        data: daftar,
        meta: buatMeta({ total: daftar.length, ...meta }),
    };
}

export function responsKosong(meta: Partial<PaginationMeta> = {}) {
    return responsDaftar([], { totalPages: 0, ...meta });
}

export function bodyError(
    kode: string,
    pesan: string,
    detail: ReadonlyArray<{ field: string; pesan: string }> = []
) {
    return { sukses: false, error: { kode, pesan, detail }, requestId: "id-uji" };
}

export function handlerBelumMasuk() {
    return http.post(`${API}/refresh`, () =>
        HttpResponse.json(bodyError("UNAUTHORIZED", "Tidak ada sesi"), { status: 401 })
    );
}

export function handlerSudahMasuk(peserta: Peserta) {
    return [
        http.post(`${API}/refresh`, () => HttpResponse.json(responsSukses({ accessToken: "token-pulih" }))),
        http.get(`${API}/peserta/me`, () => HttpResponse.json(responsSukses(peserta))),
    ];
}

function halamanDariUrl(url: string): number {
    return Number(new URL(url).searchParams.get("page") ?? 1);
}

export const handlers = [
    http.get(`${API}/jurnal`, ({ request }) =>
        HttpResponse.json(
            responsDaftar(
                [buatJurnal(), buatJurnal({ id: 2, kegiatan: "Latihan MSW", statusReview: "sudah" })],
                { page: halamanDariUrl(request.url) }
            )
        )
    ),
    http.get(`${API}/jurnal/me`, ({ request }) =>
        HttpResponse.json(
            responsDaftar(
                [buatJurnal(), buatJurnal({ id: 2, kegiatan: "Latihan MSW", statusReview: "sudah" })],
                { page: halamanDariUrl(request.url) }
            )
        )
    ),
];