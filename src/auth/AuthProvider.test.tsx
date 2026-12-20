import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { ambilJurnalSaya } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import { HalamanLogin } from "../pages/HalamanLogin";
import { RutePrivat } from "../routes/RutePrivate";
import {
    API,
    buatMeta,
    buatPeserta,
    handlerBelumMasuk,
    handlerSudahMasuk,
    responsSukses,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";

const DATA_AKUN_LAMA = { daftar: [], meta: buatMeta() };

describe("AuthProvider dan cache", () => {
    it("membersihkan seluruh cache saat keluar agar tidak bocor ke akun berikutnya", async () => {
        server.use(
            ...handlerSudahMasuk(buatPeserta()),
            http.post(`${API}/logout`, () => new HttpResponse(null, { status: 204 }))
        );
        const { user, client } = renderDenganProvider(
            <Routes>
                <Route path="/login" element={<p>Halaman Login</p>} />
                <Route element={<RutePrivat />}>
                    <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
                </Route>
            </Routes>,
            { rute: "/jurnal", denganAuth: true }
        );
        await screen.findByText("Isi Jurnal");
        client.setQueryData(kunciJurnal.saya(1), DATA_AKUN_LAMA);
        expect(client.getQueryCache().getAll()).toHaveLength(1);

        await user.click(screen.getByRole("button", { name: "Keluar" }));

        expect(await screen.findByText("Halaman Login")).toBeInTheDocument();
        expect(client.getQueryCache().getAll()).toHaveLength(0);
    });

    it("membersihkan cache saat masuk sebagai akun lain", async () => {
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () =>
                HttpResponse.json(responsSukses({ accessToken: "token-baru", peserta: buatPeserta({ id: 4 }) }))
            )
        );
        const { user, client } = renderDenganProvider(
            <Routes>
                <Route path="/login" element={<HalamanLogin />} />
                <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
            </Routes>,
            { rute: "/login", denganAuth: true }
        );
        await user.type(await screen.findByLabelText(/email/i), "peserta@contoh.id");
        await user.type(screen.getByLabelText(/password/i), "rahasia123");
        client.setQueryData(kunciJurnal.saya(1), DATA_AKUN_LAMA);

        await user.click(screen.getByRole("button", { name: "Masuk" }));

        expect(await screen.findByText("Halaman Jurnal")).toBeInTheDocument();
        expect(client.getQueryData(kunciJurnal.saya(1))).toBeUndefined();
    });

    it("membersihkan cache saat sesi berakhir", async () => {
        let jumlahRefresh = 0;
        server.use(
            http.post(`${API}/refresh`, () => {
                jumlahRefresh += 1;
                return jumlahRefresh === 1
                    ? HttpResponse.json(responsSukses({ accessToken: "token-pulih" }))
                    : HttpResponse.json(
                        { sukses: false, error: { kode: "UNAUTHORIZED", pesan: "Sesi habis", detail: [] }, requestId: "x" },
                        { status: 401 }
                    );
            }),
            http.get(`${API}/peserta/me`, () => HttpResponse.json(responsSukses(buatPeserta()))),
            http.get(`${API}/jurnal/me`, () =>
                HttpResponse.json(
                    { sukses: false, error: { kode: "TOKEN_EXPIRED", pesan: "Kedaluwarsa", detail: [] }, requestId: "x" },
                    { status: 401 }
                )
            )
        );
        const { client } = renderDenganProvider(
            <Routes>
                <Route path="/login" element={<p>Halaman Login</p>} />
                <Route element={<RutePrivat />}>
                    <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
                </Route>
            </Routes>,
            { rute: "/jurnal", denganAuth: true }
        );
        await screen.findByText("Isi Jurnal");
        client.setQueryData(kunciJurnal.saya(1), DATA_AKUN_LAMA);

        await ambilJurnalSaya({ halaman: 1 }).catch(() => undefined);

        expect(await screen.findByText("Halaman Login")).toBeInTheDocument();
        expect(client.getQueryData(kunciJurnal.saya(1))).toBeUndefined();
    });
});