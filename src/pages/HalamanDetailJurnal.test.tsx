import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { API, bodyError, buatJurnal, responsSukses } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanDetailJurnal } from "./HalamanDetailJurnal";

function renderDetail(alamat: string) {
    return renderDenganProvider(
        <Routes>
            <Route path="/jurnal/:id" element={<HalamanDetailJurnal />} />
        </Routes>,
        { rute: alamat }
    );
}

describe("HalamanDetailJurnal", () => {
    it("menampilkan jurnal dan tautan kembali ke daftar", async () => {
        server.use(
            http.get(`${API}/jurnal/5`, () =>
                HttpResponse.json(responsSukses(buatJurnal({ id: 5, kegiatan: "Menulis tes detail" })))
            )
        );
        renderDetail("/jurnal/5");

        expect(await screen.findByText("Menulis tes detail")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /kembali ke daftar jurnal/i })).toHaveAttribute("href", "/jurnal");
    });

    it.each(["abc", "0", "-3", "1e3", "007"])(
        "nomor %s menampilkan halaman 404 tanpa memanggil API",
        async (nomor) => {
            let jumlahPanggilan = 0;
            server.use(
                http.get(`${API}/jurnal/:id`, () => {
                    jumlahPanggilan += 1;
                    return HttpResponse.json(responsSukses(buatJurnal()));
                })
            );
            renderDetail(`/jurnal/${nomor}`);

            expect(await screen.findByRole("heading", { name: /tidak ditemukan|404/i })).toBeInTheDocument();
            expect(jumlahPanggilan).toBe(0);
        }
    );

    it("jurnal yang tidak ada di server menampilkan pesan tanpa tombol coba lagi", async () => {
        server.use(
            http.get(`${API}/jurnal/99`, () =>
                HttpResponse.json(bodyError("NOT_FOUND", "Tidak ada"), { status: 404 })
            )
        );
        renderDetail("/jurnal/99");

        expect(await screen.findByRole("alert")).toHaveTextContent(/tidak ditemukan/i);
        expect(screen.queryByRole("button", { name: /coba lagi/i })).not.toBeInTheDocument();
    });

    it("jurnal milik orang lain menampilkan pesan akses ditolak tanpa tombol coba lagi", async () => {
        server.use(
            http.get(`${API}/jurnal/8`, () =>
                HttpResponse.json(bodyError("FORBIDDEN", "Dilarang"), { status: 403 })
            )
        );
        renderDetail("/jurnal/8");

        expect(await screen.findByRole("alert")).toHaveTextContent(/tidak memiliki akses/i);
        expect(screen.queryByRole("button", { name: /coba lagi/i })).not.toBeInTheDocument();
    });

    it("kesalahan server menampilkan tombol coba lagi yang mengambil data ulang", async () => {
        server.use(
            http.get(`${API}/jurnal/5`, () => HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 }), {
                once: true,
            }),
            http.get(`${API}/jurnal/5`, () =>
                HttpResponse.json(responsSukses(buatJurnal({ id: 5, kegiatan: "Berhasil setelah coba lagi" })))
            )
        );
        const { user } = renderDetail("/jurnal/5");

        await user.click(await screen.findByRole("button", { name: /coba lagi/i }));

        expect(await screen.findByText("Berhasil setelah coba lagi")).toBeInTheDocument();
    });
});