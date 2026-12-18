import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { adalahSesiBerakhir, ambilTujuan } from "../auth/tujuan";
import { aturAuth } from "../test/auth";
import { buatPeserta } from "../test/handlers";
import { RutePrivat } from "./RutePrivate";

vi.mock("../auth/useAuth");

function HalamanLoginPalsu() {
    const lokasi = useLocation();
    return (
        <p>
            Halaman Login, tujuan: {ambilTujuan(lokasi.state)}, berakhir:{" "}
            {String(adalahSesiBerakhir(lokasi.state))}
        </p>
    );
}

function renderRute(awal = "/jurnal") {
    return render(
        <MemoryRouter initialEntries={[awal]}>
            <Routes>
                <Route path="/login" element={<HalamanLoginPalsu />} />
                <Route element={<RutePrivat />}>
                    <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
                </Route>
            </Routes>
        </MemoryRouter>
    );
}

describe("RutePrivat", () => {
    it("mengarahkan ke login saat belum masuk dan mengingat tujuan awal", () => {
        aturAuth({ status: "keluar" });
        renderRute("/jurnal?halaman=2");

        expect(screen.getByText(/halaman login/i)).toHaveTextContent("tujuan: /jurnal?halaman=2");
        expect(screen.getByText(/halaman login/i)).toHaveTextContent("berakhir: false");
        expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
    });

    it("meneruskan penanda sesi berakhir ke halaman login", () => {
        aturAuth({ status: "keluar", sesiBerakhir: true });
        renderRute();

        expect(screen.getByText(/halaman login/i)).toHaveTextContent("berakhir: true");
    });

    it("tidak membawa tujuan lama saat keluar disengaja", () => {
        aturAuth({ status: "keluar", sengaja: true });
        renderRute("/jurnal?halaman=2");

        expect(screen.getByText(/halaman login/i)).toHaveTextContent("tujuan: /jurnal,");
        expect(screen.getByText(/halaman login/i)).not.toHaveTextContent("halaman=2");
    });

    it("menampilkan isi di dalam kerangka aplikasi saat sudah masuk", () => {
        aturAuth({ status: "masuk", pengguna: buatPeserta() });
        renderRute();

        expect(screen.getByText("Isi Jurnal")).toBeInTheDocument();
        expect(screen.getByRole("navigation", { name: "Utama" })).toBeInTheDocument();
    });

    it("tidak mengarahkan ke login selagi status masuk masih diperiksa", () => {
        aturAuth({ status: "memeriksa" });
        renderRute();

        expect(screen.getByRole("status")).toHaveTextContent(/memeriksa sesi/i);
        expect(screen.queryByText(/halaman login/i)).not.toBeInTheDocument();
        expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
    });

    it("menampilkan pesan error dan tombol muat ulang saat pemeriksaan sesi gagal", () => {
        aturAuth({ status: "galat", error: new ApiError("x", 0, "NETWORK_ERROR") });
        renderRute();

        expect(screen.getByRole("alert")).toHaveTextContent(/tidak dapat terhubung/i);
        expect(screen.getByRole("button", { name: /muat ulang/i })).toBeInTheDocument();
        expect(screen.queryByText(/halaman login/i)).not.toBeInTheDocument();
    });
});