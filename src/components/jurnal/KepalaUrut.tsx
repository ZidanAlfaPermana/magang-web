import type { Arah } from "../../lib/paramJurnal";

interface KepalaUrutProps {
    label: string;
    aktif: boolean;
    arah: Arah;
    onUrut: () => void;
}

export function KepalaUrut({ label, aktif, arah, onUrut }: KepalaUrutProps) {
    const ariaSort = aktif ? (arah === "asc" ? "ascending" : "descending") : "none";

    return (
        <th scope="col" aria-sort={ariaSort} className="px-3 py-2 text-left">
            <button
                type="button"
                onClick={onUrut}
                className="inline-flex items-center gap-1 font-semibold hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
            >
                {label}
                <span aria-hidden="true">{aktif ? (arah === "asc" ? "▲" : "▼") : "↕"}</span>
            </button>
        </th>
    );
}