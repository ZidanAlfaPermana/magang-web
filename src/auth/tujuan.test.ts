import { describe, expect, it } from "vitest";
import { adalahSesiBerakhir, ambilTujuan } from "./tujuan";

describe("ambilTujuan", () => {
    it("memakai bawaan saat tidak ada state", () => {
        expect(ambilTujuan(undefined)).toBe("/jurnal");
        expect(ambilTujuan(null)).toBe("/jurnal");
        expect(ambilTujuan("teks")).toBe("/jurnal");
        expect(ambilTujuan({})).toBe("/jurnal");
    });

    it.each(["/jurnal/5", "/jurnal?halaman=2&status=belum", "/mentor/jurnal#atas"])(
        "menerima tujuan di dalam aplikasi %s",
        (dari) => {
            expect(ambilTujuan({ dari })).toBe(dari);
        }
    );

    it.each([
        "https://jahat.example/jurnal",
        "//jahat.example/jurnal",
        "/\\jahat.example",
        "jurnal/5",
        "/login",
        "/login?x=1",
        "/jurnal 5",
        "javascript:alert(1)",
        "",
    ])("menolak tujuan tidak aman %j", (dari) => {
        expect(ambilTujuan({ dari })).toBe("/jurnal");
    });

    it("menolak dari yang bukan string", () => {
        expect(ambilTujuan({ dari: 5 })).toBe("/jurnal");
    });

    it("memakai bawaan yang diberikan pemanggil", () => {
        expect(ambilTujuan(undefined, "/profil")).toBe("/profil");
    });
});

describe("adalahSesiBerakhir", () => {
    it("hanya benar saat sesiBerakhir bernilai true", () => {
        expect(adalahSesiBerakhir({ sesiBerakhir: true })).toBe(true);
        expect(adalahSesiBerakhir({ sesiBerakhir: false })).toBe(false);
        expect(adalahSesiBerakhir({ sesiBerakhir: "true" })).toBe(false);
        expect(adalahSesiBerakhir(null)).toBe(false);
        expect(adalahSesiBerakhir(undefined)).toBe(false);
    });
});