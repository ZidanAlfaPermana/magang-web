import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Arah } from "../../lib/paramJurnal";
import { KepalaUrut } from "./KepalaUrut";

interface PropsKepala {
    aktif: boolean;
    arah: Arah;
    onUrut?: () => void;
}

function renderKepala({ aktif, arah, onUrut = vi.fn() }: PropsKepala) {
    return render(
        <table>
            <thead>
            <tr>
                <KepalaUrut label="Tanggal" aktif={aktif} arah={arah} onUrut={onUrut} />
            </tr>
            </thead>
        </table>
    );
}

const KASUS_ARIA_SORT: ReadonlyArray<[boolean, Arah, string]> = [
    [true, "asc", "ascending"],
    [true, "desc", "descending"],
    [false, "desc", "none"],
];

describe("KepalaUrut", () => {
    it.each(KASUS_ARIA_SORT)("aktif=%s arah=%s menghasilkan aria-sort=%s", (aktif, arah, diharapkan) => {
        renderKepala({ aktif, arah });
        expect(screen.getByRole("columnheader", { name: /tanggal/i })).toHaveAttribute("aria-sort", diharapkan);
    });

    it("memanggil onUrut saat tombol di kepala kolom diklik", async () => {
        const user = userEvent.setup();
        const onUrut = vi.fn();
        renderKepala({ aktif: false, arah: "desc", onUrut });

        await user.click(screen.getByRole("button", { name: /tanggal/i }));

        expect(onUrut).toHaveBeenCalledTimes(1);
    });
});