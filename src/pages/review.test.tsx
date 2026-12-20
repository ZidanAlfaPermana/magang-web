import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, bodyError, buatJurnal, responsDaftar } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { aturLebarLayar } from "../test/viewport";
import { HalamanMentorJurnal } from "./HalamanMentorJurnal";

const RUTE = "/mentor/jurnal";

interface PermintaanReview {
    id: string | readonly string[] | undefined;
    body: unknown;
}

function siapkanDaftar() {
    let sudahDireview = false;
    server.use(
        http.get(`${API}/jurnal`, () =>
            HttpResponse.json(
                responsDaftar([buatJurnal({ statusReview: sudahDireview ? "sudah" : "belum" })])
            )
        )
    );
    return {
        tandaiSudah() {
            sudahDireview = true;
        },
    };
}

async function bukaFormReview(user: ReturnType<typeof renderDenganProvider>["user"]) {
    await user.click(await screen.findByRole("button", { name: /review jurnal: belajar vitest/i }));
}

describe("review jurnal oleh mentor", () => {
    it("mengirim review ke API lalu menutup form dan memperbarui daftar", async () => {
        aturLebarLayar(1024);
        const daftar = siapkanDaftar();
        const diterima: PermintaanReview[] = [];
        server.use(
            http.patch(`${API}/jurnal/:id/review`, async ({ request, params }) => {
                diterima.push({ id: params.id, body: await request.json() });
                daftar.tandaiSudah();
                return HttpResponse.json({ sukses: true, pesan: "Berhasil", data: buatJurnal({ statusReview: "sudah" }) });
            })
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await bukaFormReview(user);
        await user.type(screen.getByLabelText(/catatan/i), "Sudah bagus sekali");
        await user.click(screen.getByRole("button", { name: "Simpan review" }));

        await waitFor(() => expect(diterima).toHaveLength(1));
        expect(diterima[0]).toEqual({ id: "1", body: { statusReview: "sudah", catatan: "Sudah bagus sekali" } });
        await waitFor(() =>
            expect(screen.queryByRole("button", { name: "Simpan review" })).not.toBeInTheDocument()
        );
        await waitFor(() =>
            expect(within(screen.getByRole("table")).getByText("Sudah direview")).toBeInTheDocument()
        );
    });

    it("menolak catatan yang terlalu pendek tanpa mengirim permintaan", async () => {
        aturLebarLayar(1024);
        siapkanDaftar();
        let jumlahPatch = 0;
        server.use(
            http.patch(`${API}/jurnal/:id/review`, () => {
                jumlahPatch += 1;
                return HttpResponse.json({ sukses: true, pesan: "Berhasil", data: buatJurnal() });
            })
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await bukaFormReview(user);
        await user.type(screen.getByLabelText(/catatan/i), "oke");
        await user.click(screen.getByRole("button", { name: "Simpan review" }));

        expect(await screen.findByText(/minimal 5 karakter/i, { selector: "p" })).toBeInTheDocument();
        expect(jumlahPatch).toBe(0);
    });

    it("menampilkan error 422 dari server di bawah kolom catatan", async () => {
        aturLebarLayar(1024);
        siapkanDaftar();
        server.use(
            http.patch(`${API}/jurnal/:id/review`, () =>
                HttpResponse.json(
                    bodyError("VALIDATION_ERROR", "Validasi gagal", [
                        { field: "catatan", pesan: "Catatan mengandung kata terlarang" },
                    ]),
                    { status: 422 }
                )
            )
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await bukaFormReview(user);
        await user.type(screen.getByLabelText(/catatan/i), "Catatan yang cukup panjang");
        await user.click(screen.getByRole("button", { name: "Simpan review" }));

        expect(await screen.findByText("Catatan mengandung kata terlarang")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Simpan review" })).toBeInTheDocument();
    });

    it("menampilkan pesan umum saat ditolak 403 dan form tetap terbuka", async () => {
        aturLebarLayar(1024);
        siapkanDaftar();
        server.use(
            http.patch(`${API}/jurnal/:id/review`, () =>
                HttpResponse.json(bodyError("FORBIDDEN", "Dilarang"), { status: 403 })
            )
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await bukaFormReview(user);
        await user.type(screen.getByLabelText(/catatan/i), "Catatan yang cukup panjang");
        await user.click(screen.getByRole("button", { name: "Simpan review" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/tidak memiliki akses/i);
        expect(screen.getByLabelText(/catatan/i)).toHaveValue("Catatan yang cukup panjang");
    });

    it("tombol batal menutup form tanpa mengirim permintaan", async () => {
        aturLebarLayar(1024);
        siapkanDaftar();
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await bukaFormReview(user);
        await user.click(screen.getByRole("button", { name: "Batal" }));

        expect(screen.queryByRole("button", { name: "Simpan review" })).not.toBeInTheDocument();
    });
});