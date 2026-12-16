import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StatusReview } from "../../api/types";
import { LencanaStatus } from "./LencanaStatus";

const KASUS: ReadonlyArray<[StatusReview, string]> = [
    ["belum", "Belum direview"],
    ["sudah", "Sudah direview"],
];

describe("LencanaStatus", () => {
    it.each(KASUS)("status %s ditampilkan sebagai teks %s", (status, teks) => {
        render(<LencanaStatus status={status} />);
        expect(screen.getByText(teks)).toBeInTheDocument();
    });
});