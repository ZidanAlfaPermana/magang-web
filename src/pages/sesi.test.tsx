import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { RutePrivat } from "../routes/RutePrivate";
import { adalahSesiBerakhir, ambilTujuan } from "../auth/tujuan";
import {
    API,
    bodyError,
    buatJurnal,
    buatPeserta,
    handlerSudahMasuk,
    responsDaftar,
    responsSukses,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanMentorJurnal } from "./HalamanMentorJurnal";

const KEDALUWARSA = () =>
    HttpResponse.json(bodyError("TOKEN_EXPIRED", "Token kedaluwarsa"), { status: 401 });

function LoginPalsu() {
    const lokasi = useLocation();
    return <p>Halaman Login {adalahSesiBerakhir(lokasi.state) ? "(sesi berakhir)" : ""}</p>;
}

function TujuanLoginPalsu() {
    const lokasi = useLocation();
    return <p>Login berikutnya menuju {ambilTujuan(lokasi.state)}</p>;
}

describe("sesi dan refresh token pada halaman", () => {
    it("setelah keluar sengaja, login berikutnya tidak mewarisi halaman terakhir", async () => {
        server.use(
            ...handlerSudahMasuk(buatPeserta({ role: "mentor" })),
            http.post(`${API}/logout`, () => new HttpResponse(null, { status: 204 }))
        );

        const { user } = renderDenganProvider(
            <Routes>
                <Route path="/login" element={<TujuanLoginPalsu />} />
                <Route element={<RutePrivat />}>
                    <Route path="/mentor/jurnal" element={<p>Isi Panel Mentor</p>} />
                </Route>
            </Routes>,
            { rute: "/mentor/jurnal", denganAuth: true }
        );
        await screen.findByText("Isi Panel Mentor");

        await user.click(screen.getByRole("button", { name: "Keluar" }));

        expect(await screen.findByText(/login berikutnya menuju/i)).toHaveTextContent("menuju /jurnal");
    });

    it("memperbarui token lalu menampilkan data saat permintaan pertama kedaluwarsa", async () => {
        const tokenPerPermintaan: Array<string | null> = [];
        let jumlahRefresh = 0;
        server.use(
            http.get(`${API}/jurnal`, ({ request }) => {
                const token = request.headers.get("Authorization");
                tokenPerPermintaan.push(token);
                return token === "Bearer token-baru"
                    ? HttpResponse.json(responsDaftar([buatJurnal()]))
                    : KEDALUWARSA();
            }),
            http.post(`${API}/refresh`, () => {
                jumlahRefresh += 1;
                return HttpResponse.json(responsSukses({ accessToken: "token-baru" }));
            })
        );

        renderDenganProvider(<HalamanMentorJurnal />, { rute: "/mentor/jurnal" });

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(jumlahRefresh).toBe(1);
        expect(tokenPerPermintaan.at(-1)).toBe("Bearer token-baru");
    });

    it("kembali ke login dengan penanda sesi berakhir saat refresh juga gagal", async () => {
        let jumlahRefresh = 0;
        server.use(
            http.post(`${API}/refresh`, () => {
                jumlahRefresh += 1;
                return jumlahRefresh === 1
                    ? HttpResponse.json(responsSukses({ accessToken: "token-pulih" }))
                    : HttpResponse.json(bodyError("UNAUTHORIZED", "Sesi habis"), { status: 401 });
            }),
            http.get(`${API}/peserta/me`, () =>
                HttpResponse.json(responsSukses(buatPeserta({ role: "mentor" })))
            ),
            http.get(`${API}/jurnal`, KEDALUWARSA)
        );

        renderDenganProvider(
            <Routes>
                <Route path="/login" element={<LoginPalsu />} />
                <Route element={<RutePrivat />}>
                    <Route path="/mentor/jurnal" element={<HalamanMentorJurnal />} />
                </Route>
            </Routes>,
            { rute: "/mentor/jurnal", denganAuth: true }
        );

        expect(await screen.findByText("Halaman Login (sesi berakhir)")).toBeInTheDocument();
        expect(jumlahRefresh).toBe(2);
    });
});