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
                ukuran="sm"
                variant="secondary"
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
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasNext || tunggu}
                onClick={() => onUbah(meta.page + 1)}
            >
                Berikutnya
            </Button>
        </nav>
    );
}