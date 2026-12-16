import {render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {describe, expect, it, vi} from "vitest";
import {Button} from "./Button";

describe("Button", () => {
    it("memanggil onClick saat diklik", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Simpan</Button>);

        await user.click(screen.getByRole("button", {name: "Simpan"}));

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("tidak memanggil onClick saat disabled", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                Simpan
            </Button>
        );

        await user.click(screen.getByRole("button", {name: "Simpan"}));

        expect(onClick).not.toHaveBeenCalled();
    });

    it("bertipe button secara bawaan agar tidak mengirim form tanpa sengaja", () => {
        render(<Button>Simpan</Button>);
        expect(screen.getByRole("button", {name: "Simpan"})).toHaveAttribute("type", "button");
    });

    it("tetap bisa dijadikan tombol kirim form lewat type=submit", () => {
        render(<Button type="submit">Simpan</Button>);
        expect(screen.getByRole("button", {name: "Simpan"})).toHaveAttribute("type", "submit");
    });
});