import {
    keepPreviousData,
    queryOptions,
    skipToken,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import { ambilJurnal, ambilJurnalSaya, ambilSemuaJurnal, buatJurnal, reviewJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import type { FilterMentor } from "../api/kunci";
import type { JurnalBaru, ReviewJurnalRequest } from "../api/types";

export type ParamReview = { id: number } & (
    | { statusReview: "sudah"; catatan: string }
    | { statusReview: "belum"; catatan?: string }
    );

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

export const jurnalMentorOptions = (filter: FilterMentor) =>
    queryOptions({
        queryKey: kunciJurnal.mentor(filter),
        queryFn: ({ signal }) => ambilSemuaJurnal({ ...filter, signal }),
    });

export function useJurnalMentor(filter: FilterMentor) {
    return useQuery({ ...jurnalMentorOptions(filter), placeholderData: keepPreviousData });
}

export function useBuatJurnal() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: JurnalBaru) => buatJurnal(data),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: kunciJurnal.sayaSemua() }),
                queryClient.invalidateQueries({ queryKey: kunciJurnal.mentorSemua() }),
            ]);
            await queryClient.refetchQueries({ queryKey: kunciJurnal.saya(1) });
        },
    });
}
export function useReviewJurnal() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, ...body }: ParamReview) => reviewJurnal(id, body),
        onSuccess: async (_data, { id }) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: kunciJurnal.mentorSemua() }),
                queryClient.invalidateQueries({ queryKey: kunciJurnal.detail(id) }),
            ]);
        },
    });
}

export function useReviewDetailOptimistis(id: number) {
    const queryClient = useQueryClient();
    const opsi = jurnalDetailOptions(id);

    return useMutation({
        mutationFn: (body: ReviewJurnalRequest) => reviewJurnal(id, body),

        onMutate: async (body) => {
            await queryClient.cancelQueries({ queryKey: opsi.queryKey });
            const sebelumnya = queryClient.getQueryData(opsi.queryKey);

            queryClient.setQueryData(opsi.queryKey, (lama) =>
                lama
                    ? { ...lama, statusReview: body.statusReview, catatan: body.catatan ?? lama.catatan }
                    : lama
            );

            return { sebelumnya };
        },

        onError: (_error, _body, konteks) => {
            if (konteks) {
                queryClient.setQueryData(opsi.queryKey, konteks.sebelumnya);
            }
        },

        onSettled: () => queryClient.invalidateQueries({ queryKey: opsi.queryKey }),
    });
}