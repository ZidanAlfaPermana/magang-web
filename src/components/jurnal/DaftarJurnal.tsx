import type { Jurnal } from "../../api/types";
import { JurnalCard } from "./JurnalCard";

interface DaftarJurnalProps {
    jurnal: readonly Jurnal[];
}

export function DaftarJurnal({ jurnal }: DaftarJurnalProps) {
    return (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {jurnal.map((j) => (
                <li key={j.id}>
                    <JurnalCard jurnal={j} denganTautan />
                </li>
            ))}
        </ul>
    );
}