import { describe, expect, it } from "vitest";
import { bacaParamJurnal, keFilterApi, ubahParam } from "./paramJurnal";

const baca = (query: string) => bacaParamJurnal(new URLSearchParams(query));

describe("bacaParamJurnal", () => {
    it("memakai nilai bawaan saat URL kosong", () => {
        expect(baca("")).toEqual({
            halaman: 1,
            urut: "createdAt",
            arah: "desc",
            status: undefined,
            dari: undefined,
            sampai: undefined,
        });
    });

    it("menerima halaman yang valid", () => {
        expect(baca("halaman=3").halaman).toBe(3);
    });

    it.each(["-5", "abc", "2.5", "0", ""])("halaman=%s jatuh ke 1", (nilai) => {
        expect(baca(`halaman=${nilai}`).halaman).toBe(1);
    });

    it.each(["1e3", "007", "0x10", " 5 ", "+5", "5.0", "99999999999999999999"])(
        "halaman=%s ditolak karena bukan bilangan bulat desimal polos yang aman",
        (nilai) => {
            expect(baca(`halaman=${encodeURIComponent(nilai)}`).halaman).toBe(1);
        }
    );

    it("menolak kolom urut di luar whitelist", () => {
        expect(baca("urut=password").urut).toBe("createdAt");
    });

    it("menolak arah di luar whitelist", () => {
        expect(baca("arah=sideways").arah).toBe("desc");
    });

    it("menolak status di luar whitelist", () => {
        expect(baca("status=admin").status).toBeUndefined();
    });

    it("menerima status yang sah", () => {
        expect(baca("status=belum").status).toBe("belum");
    });

    it("parameter ganda: yang pertama dipakai", () => {
        expect(baca("status=belum&status=sudah").status).toBe("belum");
    });

    it.each(["2026-02-31", "2026-02-29", "bukan-tanggal", "2026-13-01"])(
        "tanggal tidak nyata %s ditolak",
        (nilai) => {
            expect(baca(`dari=${nilai}`).dari).toBeUndefined();
        }
    );

    it.each(["2026-03-01", "2028-02-29"])("tanggal nyata %s diterima", (nilai) => {
        expect(baca(`dari=${nilai}`).dari).toBe(nilai);
    });
});

describe("ubahParam", () => {
    it("menghapus kunci saat nilainya kosong", () => {
        const hasil = ubahParam(new URLSearchParams("status=belum&halaman=3"), { status: undefined });
        expect(hasil.toString()).toBe("halaman=3");
    });

    it("resetHalaman menghapus halaman", () => {
        const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "belum" }, { resetHalaman: true });
        expect(hasil.toString()).toBe("status=belum");
    });

    it("tanpa resetHalaman, halaman dipertahankan", () => {
        const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "belum" });
        expect(hasil.get("halaman")).toBe("3");
    });

    it("tidak mengubah objek asal", () => {
        const lama = new URLSearchParams("halaman=3");
        ubahParam(lama, { halaman: "4" });
        expect(lama.get("halaman")).toBe("3");
    });
});

describe("keFilterApi", () => {
    it("menerjemahkan nama parameter URL ke nama parameter API", () => {
        expect(
            keFilterApi({
                halaman: 2,
                urut: "statusReview",
                arah: "asc",
                status: "belum",
                dari: "2026-03-01",
                sampai: "2026-03-31",
            })
        ).toEqual({
            page: 2,
            sortBy: "statusReview",
            order: "ASC",
            statusReview: "belum",
            from: "2026-03-01",
            to: "2026-03-31",
        });
    });
});