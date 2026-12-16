import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "./AppShell";

const { keluar } = vi.hoisted(() => ({ keluar: vi.fn() }));

vi.mock("../../auth/useAuth", () => ({ useAuth: () => ({ keluar }) }));

function renderShell() {
    return render(
        <MemoryRouter initialEntries={["/jurnal"]}>
            <AppShell>
                <p>Isi halaman</p>
            </AppShell>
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
        await user.click(screen.getByRole("link", { name: "Review Mentor" }));

        expect(screen.getByRole("button", { name: "Buka menu" })).toBeInTheDocument();
    });

    it("menyediakan tautan lompat ke konten yang menunjuk ke area utama", () => {
        renderShell();

        expect(screen.getByRole("link", { name: "Lompat ke konten" })).toHaveAttribute("href", "#konten");
        expect(screen.getByRole("main")).toHaveAttribute("id", "konten");
    });

    it("tautan menu mengarah ke rute yang benar-benar ada", () => {
        renderShell();
        const menu = screen.getByRole("navigation", { name: "Utama" });

        expect(screen.getByRole("link", { name: "Jurnal Saya" })).toHaveAttribute("href", "/jurnal");
        expect(screen.getByRole("link", { name: "Review Mentor" })).toHaveAttribute("href", "/mentor/jurnal");
        expect(menu).toBeInTheDocument();
    });

    it("menandai halaman aktif lewat aria-current", () => {
        renderShell();

        expect(screen.getByRole("link", { name: "Jurnal Saya" })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("link", { name: "Review Mentor" })).not.toHaveAttribute("aria-current");
    });

    it("tombol Keluar memanggil keluar", async () => {
        const user = userEvent.setup();
        keluar.mockClear();
        renderShell();

        await user.click(screen.getByRole("button", { name: "Keluar" }));

        expect(keluar).toHaveBeenCalledTimes(1);
    });
});