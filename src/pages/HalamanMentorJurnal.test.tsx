import { screen, waitFor, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, bodyError, buatJurnal, buatMeta, responsDaftar, responsKosong } from "../test/handlers";
import { renderDenganProvider } from "../test/render.tsx";
import { server } from "../test/server";
import { aturLebarLayar } from "../test/viewport";
import { HalamanMentorJurnal } from "./HalamanMentorJurnal";

const RUTE = "/mentor/jurnal";

function rekamPermintaan() {
    const diterima: URL[] = [];
    server.use(
        http.get(`${API}/jurnal`, ({ request }) => {
            diterima.push(new URL(request.url));
            return HttpResponse.json(responsKosong());
        })
    );
    return diterima;
}

describe("HalamanMentorJurnal", () => {
    it("menampilkan data dalam tabel pada layar lebar", async () => {
        aturLebarLayar(1024);
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await screen.findByText("Belajar Vitest");
        const tabel = screen.getByRole("table", { name: "Daftar jurnal peserta" });
        expect(within(tabel).getByText("Belajar Vitest")).toBeInTheDocument();
        expect(within(tabel).getByText("Sudah direview")).toBeInTheDocument();
        expect(within(tabel).getByText("Belum direview")).toBeInTheDocument();
    });

    it("menampilkan data sebagai kartu pada layar sempit", async () => {
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(screen.queryByRole("table")).not.toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("menampilkan keadaan memuat selama respons belum datang", async () => {
        server.use(
            http.get(`${API}/jurnal`, async () => {
                await delay(150);
                return HttpResponse.json(responsDaftar([buatJurnal()]));
            })
        );
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        expect(screen.getByRole("status")).toHaveTextContent(/memuat/i);
        expect(screen.queryByText("Belajar Vitest")).not.toBeInTheDocument();

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(screen.queryByText(/memuat jurnal/i)).not.toBeInTheDocument();
    });

    it("menampilkan pesan error dan tombol coba lagi saat server gagal", async () => {
        server.use(
            http.get(`${API}/jurnal`, () =>
                HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 })
            )
        );
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        expect(await screen.findByRole("alert")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /coba lagi/i })).toBeInTheDocument();
    });

    it("tombol coba lagi mengambil data ulang dan menampilkannya", async () => {
        server.use(
            http.get(
                `${API}/jurnal`,
                () => HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 }),
                { once: true }
            )
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        await user.click(await screen.findByRole("button", { name: /coba lagi/i }));

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("kosong karena filter menawarkan hapus filter, dan menghapusnya menampilkan kosong total", async () => {
        server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(responsKosong())));
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: `${RUTE}?status=belum` });

        expect(await screen.findByText(/tidak ada jurnal yang cocok/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /hapus filter/i }));

        expect(await screen.findByText(/belum ada jurnal/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/status review/i)).toHaveValue("semua");
    });

    it("menampilkan keterangan saat halaman melewati data yang ada", async () => {
        server.use(
            http.get(`${API}/jurnal`, () =>
                HttpResponse.json(responsKosong({ page: 3, hasPrev: true }))
            )
        );
        renderDenganProvider(<HalamanMentorJurnal />, { rute: `${RUTE}?halaman=3` });

        expect(await screen.findByText(/halaman 3 tidak memiliki jurnal/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /ke halaman pertama/i })).toBeInTheDocument();
    });

    it("mengirim filter URL ke API dengan nama parameter milik API", async () => {
        const diterima = rekamPermintaan();
        renderDenganProvider(<HalamanMentorJurnal />, {
            rute: `${RUTE}?status=belum&urut=statusReview&arah=asc&halaman=2&dari=2026-03-01&sampai=2026-03-31`,
        });
        await screen.findByText(/tidak ada jurnal yang cocok/i);

        const p = diterima[0]?.searchParams;
        expect(p?.get("statusReview")).toBe("belum");
        expect(p?.get("sortBy")).toBe("statusReview");
        expect(p?.get("order")).toBe("ASC");
        expect(p?.get("page")).toBe("2");
        expect(p?.get("from")).toBe("2026-03-01");
        expect(p?.get("to")).toBe("2026-03-31");
    });

    it("parameter URL berbahaya tidak sampai ke API", async () => {
        const diterima = rekamPermintaan();
        renderDenganProvider(<HalamanMentorJurnal />, {
            rute: `${RUTE}?urut=password&arah=sideways&status=admin&halaman=-5&dari=2026-02-31`,
        });
        await screen.findByText(/belum ada jurnal/i);

        const p = diterima[0]?.searchParams;
        expect(p?.get("sortBy")).toBe("createdAt");
        expect(p?.get("order")).toBe("DESC");
        expect(p?.get("statusReview")).toBeNull();
        expect(p?.get("page")).toBe("1");
        expect(p?.get("from")).toBeNull();
    });

    it("mengubah filter status mengirim permintaan baru dan mengembalikan ke halaman 1", async () => {
        const diterima = rekamPermintaan();
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: `${RUTE}?halaman=3` });
        await screen.findByText(/belum ada jurnal|halaman 3/i);

        await user.selectOptions(screen.getByLabelText(/status review/i), "sudah");

        await waitFor(() => {
            const terakhir = diterima.at(-1)?.searchParams;
            expect(terakhir?.get("statusReview")).toBe("sudah");
            expect(terakhir?.get("page")).toBe("1");
        });
    });

    it("mengklik kepala kolom membalik arah urutan", async () => {
        aturLebarLayar(1024);
        const diterima: URL[] = [];
        server.use(
            http.get(`${API}/jurnal`, ({ request }) => {
                diterima.push(new URL(request.url));
                return HttpResponse.json(responsDaftar([buatJurnal()]));
            })
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });
        await screen.findByText("Belajar Vitest");

        await user.click(screen.getByRole("button", { name: /tanggal/i }));

        await waitFor(() => expect(diterima.at(-1)?.searchParams.get("order")).toBe("ASC"));
        expect(screen.getByRole("columnheader", { name: /tanggal/i })).toHaveAttribute("aria-sort", "ascending");
    });

    it("mengambil halaman berikutnya lebih dulu (prefetch)", async () => {
        const halamanDiminta: string[] = [];
        server.use(
            http.get(`${API}/jurnal`, ({ request }) => {
                const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
                halamanDiminta.push(String(page));
                return HttpResponse.json(
                    responsDaftar(
                        [buatJurnal({ id: page })],
                        buatMeta({ page, totalPages: 2, hasNext: page < 2, hasPrev: page > 1 })
                    )
                );
            })
        );
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });
        await screen.findByText(/halaman 1 dari 2/i);

        await waitFor(() => expect(halamanDiminta).toContain("2"));
    });

    it("pindah ke halaman berikutnya lewat tombol", async () => {
        server.use(
            http.get(`${API}/jurnal`, ({ request }) => {
                const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
                return HttpResponse.json(
                    responsDaftar(
                        [buatJurnal({ id: page })],
                        buatMeta({ page, totalPages: 2, hasNext: page < 2, hasPrev: page > 1 })
                    )
                );
            })
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });
        await screen.findByText(/halaman 1 dari 2/i);

        await user.click(screen.getByRole("button", { name: "Berikutnya" }));

        expect(await screen.findByText(/halaman 2 dari 2/i)).toBeInTheDocument();
    });

    it("tetap menampilkan halaman lama selagi halaman berikutnya dimuat (tanpa kedip)", async () => {
        server.use(
            http.get(`${API}/jurnal`, async ({ request }) => {
                const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
                if (page === 2) await delay(300);
                return HttpResponse.json(
                    responsDaftar(
                        [buatJurnal({ id: page, kegiatan: `Jurnal halaman ${page}` })],
                        buatMeta({ page, totalPages: 2, hasNext: page < 2, hasPrev: page > 1 })
                    )
                );
            })
        );
        const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });
        await screen.findByText("Jurnal halaman 1");

        await user.click(screen.getByRole("button", { name: "Berikutnya" }));

        expect(screen.getByText("Jurnal halaman 1")).toBeInTheDocument();
        expect(screen.queryByText(/memuat jurnal/i)).not.toBeInTheDocument();
        expect(await screen.findByText("Jurnal halaman 2")).toBeInTheDocument();
    });

    it("menampilkan judul yang sangat panjang apa adanya sebagai tautan", async () => {
        const panjang = "x".repeat(200);
        server.use(
            http.get(`${API}/jurnal`, () =>
                HttpResponse.json(responsDaftar([buatJurnal({ kegiatan: panjang })]))
            )
        );
        renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

        expect(await screen.findByRole("link", { name: panjang })).toHaveAttribute("href", "/jurnal/1");
    });
});