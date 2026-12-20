import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, bodyError, buatJurnal, buatMeta, responsDaftar, responsKosong } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanJurnal } from "./HalamanJurnal";

function halamanDariUrl(url: string): number {
    return Number(new URL(url).searchParams.get("page") ?? 1);
}

function aturDuaHalaman(diminta: number[] = []) {
    server.use(
        http.get(`${API}/jurnal/me`, ({ request }) => {
            const page = halamanDariUrl(request.url);
            diminta.push(page);
            return HttpResponse.json(
                responsDaftar(
                    [buatJurnal({ id: page, kegiatan: `Jurnal halaman ${page}` })],
                    buatMeta({ page, totalPages: 2, hasNext: page < 2, hasPrev: page > 1 })
                )
            );
        })
    );
    return diminta;
}

describe("HalamanJurnal", () => {
    it("menampilkan daftar dengan tautan untuk menulis jurnal baru", async () => {
        renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /tulis jurnal baru/i })).toHaveAttribute("href", "/jurnal/baru");
    });

    it("membaca nomor halaman dari URL dan meminta halaman itu ke API", async () => {
        const diminta = aturDuaHalaman();
        renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal?halaman=2" });

        expect(await screen.findByText("Jurnal halaman 2")).toBeInTheDocument();
        expect(diminta[0]).toBe(2);
    });

    it("mengambil halaman berikutnya lebih dulu (prefetch)", async () => {
        const diminta = aturDuaHalaman();
        renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });
        await screen.findByText("Jurnal halaman 1");

        await waitFor(() => expect(diminta).toContain(2));
    });

    it("pindah ke halaman berikutnya lewat tombol", async () => {
        aturDuaHalaman();
        const { user } = renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });
        await screen.findByText("Jurnal halaman 1");

        await user.click(screen.getByRole("button", { name: "Berikutnya" }));

        expect(await screen.findByText("Jurnal halaman 2")).toBeInTheDocument();
    });

    it("menampilkan ajakan menulis jurnal pertama saat belum ada data", async () => {
        server.use(http.get(`${API}/jurnal/me`, () => HttpResponse.json(responsKosong())));
        renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

        expect(await screen.findByText("Belum ada jurnal")).toBeInTheDocument();
    });

    it("menampilkan error dengan tombol coba lagi yang mengambil data ulang", async () => {
        server.use(
            http.get(`${API}/jurnal/me`, () => HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 }), {
                once: true,
            })
        );
        const { user } = renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

        await user.click(await screen.findByRole("button", { name: /coba lagi/i }));

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
    });
});