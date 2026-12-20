import { describe, expect, it } from "vitest";
import { ApiError } from "../api/errors";
import { queryClient } from "./queryClient";

function aturanRetry() {
    const retry = queryClient.getDefaultOptions().queries?.retry;
    if (typeof retry !== "function") throw new Error("retry harus berupa fungsi");
    return retry;
}

describe("kebijakan retry query", () => {
    it.each([400, 401, 403, 404, 422, 429])("tidak mengulang kesalahan klien %i", (status) => {
        expect(aturanRetry()(0, new ApiError("x", status, "KODE"))).toBe(false);
    });

    it.each([500, 502, 503])("mengulang kesalahan server %i sampai dua kali", (status) => {
        const error = new ApiError("x", status, "KODE");
        expect(aturanRetry()(0, error)).toBe(true);
        expect(aturanRetry()(1, error)).toBe(true);
        expect(aturanRetry()(2, error)).toBe(false);
    });

    it("mengulang kesalahan jaringan (status 0) sampai dua kali", () => {
        const error = new ApiError("x", 0, "NETWORK_ERROR");
        expect(aturanRetry()(0, error)).toBe(true);
        expect(aturanRetry()(2, error)).toBe(false);
    });

    it("menganggap data segar selama 30 detik", () => {
        expect(queryClient.getDefaultOptions().queries?.staleTime).toBe(30_000);
    });
});