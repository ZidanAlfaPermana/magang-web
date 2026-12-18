import { delay, http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { API, bodyError, responsSukses } from "../test/handlers";
import { server } from "../test/server";
import { ApiError } from "./errors";
import { request, setAccessToken, setSesiBerakhirHandler } from "./client";

const OK = () => HttpResponse.json(responsSukses({ ok: true }));
const KEDALUWARSA = () =>
    HttpResponse.json(bodyError("TOKEN_EXPIRED", "Token kedaluwarsa"), { status: 401 });

describe("request dan refresh token otomatis", () => {
    it("memperbarui token lalu mengulang permintaan saat dijawab TOKEN_EXPIRED", async () => {
        setAccessToken("token-lama");
        const tokenDipakai: Array<string | null> = [];
        let jumlahRefresh = 0;
        server.use(
            http.get(`${API}/uji`, ({ request: req }) => {
                const token = req.headers.get("Authorization");
                tokenDipakai.push(token);
                return token === "Bearer token-baru" ? OK() : KEDALUWARSA();
            }),
            http.post(`${API}/refresh`, () => {
                jumlahRefresh += 1;
                return HttpResponse.json(responsSukses({ accessToken: "token-baru" }));
            })
        );

        const hasil = await request<{ data: { ok: boolean } }>("GET", "/uji");

        expect(hasil.data.ok).toBe(true);
        expect(jumlahRefresh).toBe(1);
        expect(tokenDipakai).toEqual(["Bearer token-lama", "Bearer token-baru"]);
    });

    it("hanya satu pemanggilan refresh untuk beberapa permintaan serentak", async () => {
        setAccessToken("token-lama");
        let jumlahRefresh = 0;
        server.use(
            http.get(`${API}/uji/:nomor`, ({ request: req }) =>
                req.headers.get("Authorization") === "Bearer token-baru" ? OK() : KEDALUWARSA()
            ),
            http.post(`${API}/refresh`, async () => {
                jumlahRefresh += 1;
                await delay(50);
                return HttpResponse.json(responsSukses({ accessToken: "token-baru" }));
            })
        );

        await Promise.all([
            request("GET", "/uji/1"),
            request("GET", "/uji/2"),
            request("GET", "/uji/3"),
        ]);

        expect(jumlahRefresh).toBe(1);
    });

    it.each(["UNAUTHORIZED", "INVALID_TOKEN"])(
        "tidak memanggil refresh untuk kesalahan 401 berkode %s",
        async (kode) => {
            let jumlahRefresh = 0;
            server.use(
                http.get(`${API}/uji`, () => HttpResponse.json(bodyError(kode, "Ditolak"), { status: 401 })),
                http.post(`${API}/refresh`, () => {
                    jumlahRefresh += 1;
                    return HttpResponse.json(responsSukses({ accessToken: "x" }));
                })
            );

            await expect(request("GET", "/uji")).rejects.toMatchObject({ kode, status: 401 });
            expect(jumlahRefresh).toBe(0);
        }
    );

    it("melempar error dan mengumumkan sesi berakhir saat refresh juga ditolak", async () => {
        const saatBerakhir = vi.fn();
        setSesiBerakhirHandler(saatBerakhir);
        server.use(
            http.get(`${API}/uji`, KEDALUWARSA),
            http.post(`${API}/refresh`, () =>
                HttpResponse.json(bodyError("UNAUTHORIZED", "Sesi habis"), { status: 401 })
            )
        );

        await expect(request("GET", "/uji")).rejects.toBeInstanceOf(ApiError);

        expect(saatBerakhir).toHaveBeenCalledTimes(1);
        setSesiBerakhirHandler(null);
    });

    it("tidak mengumumkan sesi berakhir saat refresh gagal karena server error", async () => {
        const saatBerakhir = vi.fn();
        setSesiBerakhirHandler(saatBerakhir);
        server.use(
            http.get(`${API}/uji`, KEDALUWARSA),
            http.post(`${API}/refresh`, () =>
                HttpResponse.json(bodyError("INTERNAL_ERROR", "Gagal"), { status: 500 })
            )
        );

        await expect(request("GET", "/uji")).rejects.toMatchObject({ status: 500 });

        expect(saatBerakhir).not.toHaveBeenCalled();
        setSesiBerakhirHandler(null);
    });
});