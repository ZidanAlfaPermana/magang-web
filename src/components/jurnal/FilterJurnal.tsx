import type { StatusReview } from "../../api/types";

export type PilihanFilter = "semua" | StatusReview;

function adalahPilihan(x: string): x is PilihanFilter {
    return x === "semua" || x === "belum" || x === "sudah";
}

interface FilterJurnalProps {
    nilai: PilihanFilter;
    onUbah: (nilai: PilihanFilter) => void;
}

export function FilterJurnal({ nilai, onUbah }: FilterJurnalProps) {
    return (
        <label>
            Status review
            <select
                value={nilai}
                onChange={(e) => {
                    const dipilih = e.target.value;
                    if (adalahPilihan(dipilih)) {
                        onUbah(dipilih);
                    }
                }}
            >
                <option value="semua">Semua</option>
                <option value="belum">Belum direview</option>
                <option value="sudah">Sudah direview</option>
            </select>
        </label>
    );
}