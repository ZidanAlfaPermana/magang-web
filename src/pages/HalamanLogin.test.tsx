import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import {
    API,
    bodyError,
    buatPeserta,
    handlerBelumMasuk,
    handlerSudahMasuk,
    responsSukses,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import { HalamanLogin } from "./HalamanLogin";

function renderLogin() {
    return renderDenganProvider(
        <Routes>
            <Route path="/login" element={<HalamanLogin />} />
            <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
        </Routes>,
        { rute: "/login", denganAuth: true }
    );
}

async function isiDanKirim(user: ReturnType<typeof renderLogin>["user"], email: string, password: string) {
    await user.type(await screen.findByLabelText(/email/i), email);
    await user.type(screen.getByLabelText(/password/i), password);
    await user.click(screen.getByRole("button", { name: "Masuk" }));
}

describe("HalamanLogin", () => {
    it("menampilkan pesan error per field dari jawaban 422", async () => {
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () =>
                HttpResponse.json(
                    bodyError("VALIDATION_ERROR", "Validasi gagal", [
                        { field: "email", pesan: "Email tidak dikenal" },
                    ]),
                    { status: 422 }
                )
            )
        );
        const { user } = renderLogin();

        await isiDanKirim(user, "peserta@contoh.id", "rahasia123");

        expect(await screen.findByText("Email tidak dikenal")).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toHaveAccessibleDescription("Email tidak dikenal");
    });

    it("menampilkan pesan umum saat kredensial salah (401)", async () => {
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () =>
                HttpResponse.json(bodyError("UNAUTHORIZED", "Email atau password salah"), { status: 401 })
            )
        );
        const { user } = renderLogin();

        await isiDanKirim(user, "peserta@contoh.id", "salahsalah");

        expect(await screen.findByRole("alert")).toHaveTextContent("Email atau password salah.");
    });

    it("menampilkan pesan umum saat server gagal (500)", async () => {
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () =>
                HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 })
            )
        );
        const { user } = renderLogin();

        await isiDanKirim(user, "peserta@contoh.id", "rahasia123");

        expect(await screen.findByRole("alert")).toHaveTextContent(/kesalahan di server/i);
    });

    it("pindah ke halaman jurnal setelah login berhasil", async () => {
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () =>
                HttpResponse.json(responsSukses({ accessToken: "token-palsu", peserta: buatPeserta() }))
            )
        );
        const { user } = renderLogin();

        await isiDanKirim(user, "peserta@contoh.id", "rahasia123");

        expect(await screen.findByText("Halaman Jurnal")).toBeInTheDocument();
    });

    it("tidak mengirim permintaan login saat email tidak valid", async () => {
        let jumlahLogin = 0;
        server.use(
            handlerBelumMasuk(),
            http.post(`${API}/login`, () => {
                jumlahLogin += 1;
                return HttpResponse.json(responsSukses({ accessToken: "x", peserta: buatPeserta() }));
            })
        );
        const { user } = renderLogin();

        await isiDanKirim(user, "bukan-email", "rahasia123");

        expect(await screen.findByText(/format email tidak valid/i)).toBeInTheDocument();
        expect(jumlahLogin).toBe(0);
    });

    it("pengguna yang sesinya masih ada langsung dialihkan dari halaman login", async () => {
        server.use(...handlerSudahMasuk(buatPeserta()));
        renderLogin();

        expect(await screen.findByText("Halaman Jurnal")).toBeInTheDocument();
        expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
    });
});