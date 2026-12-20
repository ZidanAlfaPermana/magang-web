import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { API, bodyError, buatJurnal, responsDaftar, responsSukses } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanJurnal } from "./HalamanJurnal";
import { HalamanJurnalBaru } from "./HalamanJurnalBaru";

function renderRute() {
    return renderDenganProvider(
        <Routes>
            <Route path="/jurnal" element={<HalamanJurnal />} />
            <Route path="/jurnal/baru" element={<HalamanJurnalBaru />} />
        </Routes>,
        { rute: "/jurnal/baru" }
    );
}

async function isiFormValid(user: ReturnType<typeof renderRute>["user"]) {
    await user.type(screen.getByLabelText(/kegiatan hari ini/i), "Menulis tes untuk form jurnal");
    await user.type(screen.getByLabelText(/rencana besok/i), "Menulis tes refresh token");
}

describe("menulis jurnal baru", () => {
    it("mengirim data, kembali ke daftar, dan jurnal baru langsung terlihat", async () => {
        const dikirim: unknown[] = [];
        let tersimpan = false;
        server.use(
            http.post(`${API}/jurnal`, async ({ request }) => {
                dikirim.push(await request.json());
                tersimpan = true;
                return HttpResponse.json(responsSukses(buatJurnal({ id: 7 })), { status: 201 });
            }),
            http.get(`${API}/jurnal/me`, () =>
                HttpResponse.json(
                    responsDaftar(tersimpan ? [buatJurnal({ id: 7, kegiatan: "Menulis tes untuk form jurnal" })] : [])
                )
            )
        );
        const { user } = renderRute();

        await isiFormValid(user);
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        expect(await screen.findByText("Menulis tes untuk form jurnal")).toBeInTheDocument();
        expect(dikirim).toEqual([
            { kegiatan: "Menulis tes untuk form jurnal", rencanaBesok: "Menulis tes refresh token" },
        ]);
    });

    it("daftar yang sudah pernah dibuka tidak sempat menampilkan data lama setelah menyimpan", async () => {
        let tersimpan = false;
        server.use(
            http.post(`${API}/jurnal`, () => {
                tersimpan = true;
                return HttpResponse.json(responsSukses(buatJurnal({ id: 7 })), { status: 201 });
            }),
            http.get(`${API}/jurnal/me`, () =>
                HttpResponse.json(
                    responsDaftar(
                        tersimpan
                            ? [buatJurnal({ id: 7, kegiatan: "Jurnal baru" }), buatJurnal({ id: 1, kegiatan: "Jurnal lama" })]
                            : [buatJurnal({ id: 1, kegiatan: "Jurnal lama" })]
                    )
                )
            )
        );
        const { user } = renderDenganProvider(
            <Routes>
                <Route path="/jurnal" element={<HalamanJurnal />} />
                <Route path="/jurnal/baru" element={<HalamanJurnalBaru />} />
            </Routes>,
            { rute: "/jurnal" }
        );
        await screen.findByText("Jurnal lama");

        await user.click(screen.getByRole("link", { name: /tulis jurnal baru/i }));
        await isiFormValid(user);
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        await screen.findByRole("heading", { name: "Jurnal Saya" });
        expect(within(document.body).getByText("Jurnal baru")).toBeInTheDocument();
    });

    it("menolak isian yang terlalu pendek tanpa mengirim permintaan", async () => {
        let jumlahPost = 0;
        server.use(
            http.post(`${API}/jurnal`, () => {
                jumlahPost += 1;
                return HttpResponse.json(responsSukses(buatJurnal()), { status: 201 });
            })
        );
        const { user } = renderRute();

        await user.type(screen.getByLabelText(/kegiatan hari ini/i), "pendek");
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        expect(await screen.findByText(/kegiatan minimal 10 karakter/i)).toBeInTheDocument();
        expect(screen.getByText(/rencana besok minimal 5 karakter/i)).toBeInTheDocument();
        expect(jumlahPost).toBe(0);
    });

    it.each(["javascript:alert(1)", "ftp://contoh.example/berkas"])(
        "menolak link commit dengan protokol selain http dan https: %s",
        async (tautan) => {
            let jumlahPost = 0;
            server.use(
                http.post(`${API}/jurnal`, () => {
                    jumlahPost += 1;
                    return HttpResponse.json(responsSukses(buatJurnal()), { status: 201 });
                })
            );
            const { user } = renderRute();

            await isiFormValid(user);
            await user.type(screen.getByLabelText(/link commit/i), tautan);
            await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

            expect(await screen.findByText(/link commit harus berupa url yang valid/i)).toBeInTheDocument();
            expect(jumlahPost).toBe(0);
        }
    );

    it("menolak link commit yang bukan URL dan menerima URL https", async () => {
        const dikirim: unknown[] = [];
        server.use(
            http.post(`${API}/jurnal`, async ({ request }) => {
                dikirim.push(await request.json());
                return HttpResponse.json(responsSukses(buatJurnal()), { status: 201 });
            })
        );
        const { user } = renderRute();

        await isiFormValid(user);
        await user.type(screen.getByLabelText(/link commit/i), "bukan url");
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));
        expect(await screen.findByText(/link commit harus berupa url yang valid/i)).toBeInTheDocument();
        expect(dikirim).toHaveLength(0);

        await user.clear(screen.getByLabelText(/link commit/i));
        await user.type(screen.getByLabelText(/link commit/i), "https://github.com/contoh/repo/commit/abc");
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        await waitFor(() => expect(dikirim).toHaveLength(1));
        expect(dikirim[0]).toMatchObject({ linkCommit: "https://github.com/contoh/repo/commit/abc" });
    });

    it("memetakan error 422 server ke kolom yang tepat dan menyimpan isian", async () => {
        server.use(
            http.post(`${API}/jurnal`, () =>
                HttpResponse.json(
                    bodyError("VALIDATION_ERROR", "Validasi gagal", [
                        { field: "linkCommit", pesan: "Link commit tidak dapat dijangkau" },
                    ]),
                    { status: 422 }
                )
            )
        );
        const { user } = renderRute();

        await isiFormValid(user);
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        expect(await screen.findByText("Link commit tidak dapat dijangkau")).toBeInTheDocument();
        expect(screen.getByLabelText(/kegiatan hari ini/i)).toHaveValue("Menulis tes untuk form jurnal");
    });

    it("menampilkan pesan umum saat server gagal dan isian tidak hilang", async () => {
        server.use(
            http.post(`${API}/jurnal`, () =>
                HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 })
            )
        );
        const { user } = renderRute();

        await isiFormValid(user);
        await user.click(screen.getByRole("button", { name: /simpan jurnal/i }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/kesalahan di server/i);
        expect(screen.getByLabelText(/rencana besok/i)).toHaveValue("Menulis tes refresh token");
    });

    it("hanya mengirim satu jurnal saat tombol ditekan dua kali dengan cepat", async () => {
        let jumlahPost = 0;
        server.use(
            http.post(`${API}/jurnal`, async () => {
                jumlahPost += 1;
                await new Promise((selesai) => setTimeout(selesai, 100));
                return HttpResponse.json(responsSukses(buatJurnal()), { status: 201 });
            })
        );
        const { user } = renderRute();

        await isiFormValid(user);
        const tombol = screen.getByRole("button", { name: /simpan jurnal/i });
        await user.dblClick(tombol);

        await waitFor(() => expect(jumlahPost).toBeGreaterThan(0));
        expect(jumlahPost).toBe(1);
    });
});