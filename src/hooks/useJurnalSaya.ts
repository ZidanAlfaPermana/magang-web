import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ambilJurnalSaya } from "../api/jurnal";

export function useJurnalSaya(halaman: number) {
    return useQuery({
        queryKey: ["jurnal", "saya", { halaman }],
        queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }),
        placeholderData: keepPreviousData,
    });
}