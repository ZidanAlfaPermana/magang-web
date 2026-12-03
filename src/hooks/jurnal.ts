import { keepPreviousData, queryOptions, skipToken, useQuery } from "@tanstack/react-query";
import { ambilJurnal, ambilJurnalSaya, ambilSemuaJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import type { FilterMentor } from "../api/kunci";

export const jurnalSayaOptions = (halaman: number) =>
    queryOptions({
        queryKey: kunciJurnal.saya(halaman),
        queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }),
    });

export const jurnalDetailOptions = (id: number | null) =>
    queryOptions({
        queryKey: kunciJurnal.detail(id),
        queryFn: id === null ? skipToken : ({ signal }) => ambilJurnal(id, { signal }),
    });

export function useJurnalSaya(halaman: number) {
    return useQuery({ ...jurnalSayaOptions(halaman), placeholderData: keepPreviousData });
}

export function useJurnal(id: number | null) {
    return useQuery(jurnalDetailOptions(id));
}

export function useJurnalMentor(filter: FilterMentor) {
    return useQuery({
        queryKey: kunciJurnal.mentor(filter),
        queryFn: ({ signal }) => ambilSemuaJurnal({ ...filter, signal }),
        placeholderData: keepPreviousData,
    });
}