import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { Peran } from "../../auth/context";
import { aturAuth } from "../../test/auth";
import { buatPeserta } from "../../test/handlers";
import { AppShell } from "./AppShell";

vi.mock("../../auth/useAuth");

function renderShell(peran: Peran = "peserta", keluar = vi.fn()) {
    aturAuth({ status: "masuk", pengguna: buatPeserta({ role: peran }) }, keluar);
    return render(
        <MemoryRouter initialEntries={["/jurnal"]}>
            <Routes>
                <Route
                    path="*"
                    element={
                        <AppShell>
                            <p>Isi halaman</p>
                        </AppShell>
                    }
                />
            </Routes>
        </MemoryRouter>
    );
}

describe("AppShell", () => {
    it("menu ponsel tertutup di awal, lalu terbuka dan tertutup lagi", async () => {
        const user = userEvent.setup();
        renderShell();

        const tombol = screen.getByRole("button", { name: "Buka menu" });
        expect(tombol).toHaveAttribute("aria-expanded", "false");

        await user.click(tombol);
        expect(screen.getByRole("button", { name: "Tutup menu" })).toHaveAttribute("aria-expanded", "true");

        await user.click(screen.getByRole("button", { name: "Tutup menu" }));
        expect(screen.getByRole("button", { name: "Buka menu" })).toBeInTheDocument();
    });

    it("menu tertutup sendiri setelah tautan dipilih", async () => {
        const user = userEvent.setup();
        renderShell();

        await user.click(screen.getByRole("button", { name: "Buka menu" }));
        await user.click(screen.getByRole("link", { name: "Profil" }));

        expect(screen.getByRole("button", { name: "Buka menu" })).toBeInTheDocument();
    });

    it("menyediakan tautan lompat ke konten yang menunjuk ke area utama", () => {
        renderShell();

        expect(screen.getByRole("link", { name: "Lompat ke konten" })).toHaveAttribute("href", "#konten");
        expect(screen.getByRole("main")).toHaveAttribute("id", "konten");
    });

    it("tautan menu mengarah ke rute yang benar-benar ada", () => {
        renderShell("mentor");

        expect(screen.getByRole("link", { name: "Jurnal Saya" })).toHaveAttribute("href", "/jurnal");
        expect(screen.getByRole("link", { name: "Profil" })).toHaveAttribute("href", "/profil");
        expect(screen.getByRole("link", { name: "Review Mentor" })).toHaveAttribute("href", "/mentor/jurnal");
    });

    it("peserta tidak melihat menu Review Mentor", () => {
        renderShell("peserta");

        expect(screen.getByRole("link", { name: "Jurnal Saya" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Review Mentor" })).not.toBeInTheDocument();
    });

    it("mentor melihat menu Review Mentor", () => {
        renderShell("mentor");

        expect(screen.getByRole("link", { name: "Review Mentor" })).toBeInTheDocument();
    });

    it("menandai halaman aktif lewat aria-current", () => {
        renderShell("mentor");

        expect(screen.getByRole("link", { name: "Jurnal Saya" })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("link", { name: "Review Mentor" })).not.toHaveAttribute("aria-current");
    });

    it("tombol Keluar memanggil keluar", async () => {
        const user = userEvent.setup();
        const keluar = vi.fn();
        renderShell("peserta", keluar);

        await user.click(screen.getByRole("button", { name: "Keluar" }));

        expect(keluar).toHaveBeenCalledTimes(1);
    });
});