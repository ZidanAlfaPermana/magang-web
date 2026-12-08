import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna } from "../api/pesan";

export function terapkanErrorServer<T extends FieldValues>(
    error: ApiError,
    setError: UseFormSetError<T>,
    kolomDikenal: ReadonlyArray<Path<T>>
): void {
    if (error.kode !== "VALIDATION_ERROR") {
        setError("root.server", { message: pesanUntukPengguna(error) });
        return;
    }

    const umum: string[] = [];
    let terpetakan = 0;

    for (const d of error.detail) {
        const kolom = kolomDikenal.find((k) => k === d.field);
        if (kolom !== undefined) {
            setError(kolom, { type: "server", message: d.pesan });
            terpetakan += 1;
        } else {
            umum.push(`${d.field}: ${d.pesan}`);
        }
    }

    if (umum.length > 0) {
        setError("root.server", { message: umum.join("; ") });
    } else if (terpetakan === 0) {
        setError("root.server", { message: pesanUntukPengguna(error) });
    }
}