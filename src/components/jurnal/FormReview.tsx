import { useForm, useWatch } from "react-hook-form";
import type { Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { keApiError } from "../../api/errors";
import type { Jurnal } from "../../api/types";
import { useReviewJurnal } from "../../hooks/jurnal";
import type { ParamReview } from "../../hooks/jurnal";
import { skemaFormReview } from "../../schema/review";
import type { NilaiFormReview } from "../../schema/review";
import { terapkanErrorServer } from "../../utils/errorForm";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kolom } from "../ui/Kolom";

interface FormReviewProps {
    jurnal: Jurnal;
    onBerhasil: () => void;
    onBatal: () => void;
}

const KOLOM_REVIEW: ReadonlyArray<Path<NilaiFormReview>> = ["statusReview", "catatan"];

function keParamReview(id: number, nilai: NilaiFormReview): ParamReview {
    return nilai.statusReview === "sudah"
        ? { id, statusReview: "sudah", catatan: nilai.catatan }
        : { id, statusReview: "belum", catatan: nilai.catatan === "" ? undefined : nilai.catatan };
}

export function FormReview({ jurnal, onBerhasil, onBatal }: FormReviewProps) {
    const review = useReviewJurnal();

    const {
        register,
        handleSubmit,
        control,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<NilaiFormReview>({
        resolver: zodResolver(skemaFormReview),
        defaultValues: {
            statusReview: "sudah",
            catatan: jurnal.catatan ?? "",
        },
    });

    const status = useWatch({control, name: "statusReview"});

    const kirim = handleSubmit(async (nilai) => {
        try {
            await review.mutateAsync(keParamReview(jurnal.id, nilai));
            onBerhasil();
        } catch (err) {
            terapkanErrorServer(keApiError(err), setError, KOLOM_REVIEW);
        }
    });

    return (
        <form onSubmit={kirim} noValidate>
            {errors.root?.server?.message && (
                <Alert tipe="bahaya">
                    <p>{errors.root.server.message}</p>
                </Alert>
            )}
            <label htmlFor="statusReview">Status review</label>
            <select id="statusReview" {...register("statusReview")}>
                <option value="sudah">Sudah direview</option>
                <option value="belum">Kembalikan ke belum</option>
            </select>
            {errors.statusReview?.message && <p role="alert">{errors.statusReview.message}</p>}
            <Kolom
                nama="catatan"
                label={status === "sudah" ? "Catatan (wajib)" : "Catatan (opsional)"}
                jenis="textarea"
                registrasi={register("catatan")}
                error={errors.catatan?.message}
            />
            <Button type="submit" ukuran="sm" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan review"}
            </Button>
            <Button variant="secondary" ukuran="sm" onClick={onBatal}>
                Batal
            </Button>
        </form>
    );
}