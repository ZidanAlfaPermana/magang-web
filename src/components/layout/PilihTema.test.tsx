import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PilihTema } from "./PilihTema";

describe("PilihTema", () => {
    it("memilih Gelap memasang kelas dark, memilih Terang menghapusnya", async () => {
        const user = userEvent.setup();
        render(<PilihTema />);
        const pilihan = screen.getByLabelText("Tema tampilan");

        await user.selectOptions(pilihan, "gelap");
        expect(document.documentElement).toHaveClass("dark");

        await user.selectOptions(pilihan, "terang");
        expect(document.documentElement).not.toHaveClass("dark");
    });

    it("menyimpan pilihan ke localStorage sebagai JSON", async () => {
        const user = userEvent.setup();
        render(<PilihTema />);

        await user.selectOptions(screen.getByLabelText("Tema tampilan"), "gelap");

        expect(localStorage.getItem("tema")).toBe(JSON.stringify("gelap"));
    });

    it("memakai pilihan yang tersimpan saat tampil", () => {
        localStorage.setItem("tema", JSON.stringify("gelap"));
        render(<PilihTema />);

        expect(screen.getByLabelText("Tema tampilan")).toHaveValue("gelap");
        expect(document.documentElement).toHaveClass("dark");
    });

    it("mengabaikan nilai tersimpan yang tidak dikenal", () => {
        localStorage.setItem("tema", JSON.stringify("pelangi"));
        render(<PilihTema />);

        expect(screen.getByLabelText("Tema tampilan")).toHaveValue("sistem");
    });
});