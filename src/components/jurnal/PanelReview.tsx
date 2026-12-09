import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { skemaFormReview } from "../../schema/review";
import type { NilaiFormReview } from "../../schema/review";
import type { Jurnal, StatusReview } from "../../api/types";
import { Button } from "../ui/Button";
import styles from "../ui/Form.module.css";

interface PanelReviewProps {
    jurnal: Jurnal;
    onSimpan: (status: StatusReview, catatan: string) => void | Promise<void>;
    onBatal: () => void;
}

export function PanelReview({ jurnal, onSimpan, onBatal }: PanelReviewProps) {
    const idDasar = useId();
    const idCatatan = `${idDasar}-catatan`;
    const idError = `${idDasar}-error`;

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm<NilaiFormReview>({
        resolver: zodResolver(skemaFormReview),
        defaultValues: {
            statusReview: "sudah",
            catatan: jurnal.catatan ?? "",
        },
    });

    const statusReview = useWatch({ control, name: "statusReview" });

    const kirim = handleSubmit(async (nilai) => {
        await onSimpan(nilai.statusReview, nilai.catatan);
    });

    return (
        <form onSubmit={kirim} noValidate>
            <div role="radiogroup" aria-label="Status review">
                <label>
                    <input type="radio" value="sudah" {...register("statusReview")} />
                    Sudah direview
                </label>
                <label>
                    <input type="radio" value="belum" {...register("statusReview")} />
                    Belum direview
                </label>
            </div>

            <div className={styles.kolom}>
                <label htmlFor={idCatatan}>
                    {statusReview === "sudah" ? "Catatan (wajib, minimal 5 karakter)" : "Catatan (opsional)"}
                </label>
                <textarea
                    id={idCatatan}
                    {...register("catatan")}
                    aria-invalid={errors.catatan ? true : undefined}
                    aria-describedby={errors.catatan ? idError : undefined}
                />
                {errors.catatan?.message && (
                    <p id={idError} role="alert" className={styles.error}>
                        {errors.catatan.message}
                    </p>
                )}
            </div>

            <Button type="submit" ukuran="sm" disabled={isSubmitting}>
                Simpan review
            </Button>
            <Button variant="secondary" ukuran="sm" onClick={onBatal}>
                Batal
            </Button>
        </form>
    );
}