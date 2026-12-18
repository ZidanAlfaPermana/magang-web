import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { aturAuth } from "./test/auth";
import { API, buatPeserta, responsKosong } from "./test/handlers";
import { renderDenganProvider } from "./test/render";
import { server } from "./test/server";

vi.mock("./auth/useAuth");

describe("App", () => {
    it("peserta yang membuka /mentor/jurnal lewat URL diarahkan ke halaman 403 tanpa memanggil API", async () => {
        let jumlahPanggilan = 0;
        server.use(
            http.get(`${API}/jurnal`, () => {
                jumlahPanggilan += 1;
                return HttpResponse.json(responsKosong());
            })
        );
        aturAuth({ status: "masuk", pengguna: buatPeserta({ role: "peserta" }) });

        renderDenganProvider(<App />, { rute: "/mentor/jurnal" });

        expect(await screen.findByText("Akses ditolak")).toBeInTheDocument();
        expect(screen.queryByText("Panel Mentor")).not.toBeInTheDocument();
        expect(jumlahPanggilan).toBe(0);
    });

    it("mentor dapat membuka /mentor/jurnal dan melihat datanya", async () => {
        aturAuth({ status: "masuk", pengguna: buatPeserta({ id: 9, nama: "Mentor Uji", role: "mentor" }) });

        renderDenganProvider(<App />, { rute: "/mentor/jurnal" });

        expect(await screen.findByText("Belajar Vitest")).toBeInTheDocument();
        expect(screen.queryByText("Akses ditolak")).not.toBeInTheDocument();
    });

    it("halaman memiliki satu navigasi utama dan satu area utama", async () => {
        aturAuth({ status: "masuk", pengguna: buatPeserta() });

        renderDenganProvider(<App />, { rute: "/jurnal" });
        await screen.findByText("Belajar Vitest");

        expect(screen.getAllByRole("navigation", { name: "Utama" })).toHaveLength(1);
        expect(screen.getAllByRole("main")).toHaveLength(1);
    });

    it("alamat yang tidak dikenal menampilkan halaman 404 di dalam kerangka", async () => {
        aturAuth({ status: "masuk", pengguna: buatPeserta() });

        renderDenganProvider(<App />, { rute: "/tidak-ada" });

        expect(await screen.findByRole("heading", { name: /tidak ditemukan|404/i })).toBeInTheDocument();
    });
});