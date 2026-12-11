import type { PaginationMeta } from "../../api/types";
import { Button } from "./Button";

interface NavigasiHalamanProps {
    meta: PaginationMeta;
    onUbah: (halaman: number) => void;
    tunggu?: boolean;
}

export function NavigasiHalaman({ meta, onUbah, tunggu = false }: NavigasiHalamanProps) {
    return (
        <nav aria-label="Halaman">
            <Button
                variant="polos"
                disabled={!meta.hasPrev || tunggu}
                onClick={() => onUbah(meta.page - 1)}
            >
                Sebelumnya
            </Button>
            <span>
                {" "}
                Halaman {meta.page} dari {meta.totalPages}{" "}
            </span>
            <Button
                variant="polos"
                disabled={!meta.hasNext || tunggu}
                onClick={() => onUbah(meta.page + 1)}
            >
                Berikutnya
            </Button>
        </nav>
    );
}