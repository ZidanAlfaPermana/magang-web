import { describe, expect, it } from "vitest";
import { bacaNomorPositif } from "./url";

describe("bacaNomorPositif", () => {
    it.each([
        ["1", 1],
        ["42", 42],
        ["9007199254740991", Number.MAX_SAFE_INTEGER],
    ])("menerima %s sebagai %d", (mentah, hasil) => {
        expect(bacaNomorPositif(mentah)).toBe(hasil);
    });

    it.each([null, undefined, "", " ", "0", "-1", "abc", "2.5", "5.0", "1e3", "0x10", "007", "+5", " 5 ", "9007199254740992"])(
        "menolak %s",
        (mentah) => {
            expect(bacaNomorPositif(mentah)).toBeNull();
        }
    );
});