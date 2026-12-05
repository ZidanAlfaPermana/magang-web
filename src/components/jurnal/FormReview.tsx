import { useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import type { Jurnal, StatusReview } from "../../api/types";
import { useReviewJurnal } from "../../hooks/jurnal";
import type { ParamReview } from "../../hooks/jurnal";
import { ringkasGagal } from "../../utils/detailError";
import { validasiReview } from "../../utils/validasiJurnal";
import type { FormReviewErrors, FormReviewState } from "../../utils/validasiJurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kolom } from "../ui/Kolom";

interface FormReviewProps {
    jurnal: Jurnal;
    onBerhasil: () => void;
    onBatal: () => void;
}

const KOLOM_REVIEW: ReadonlyArray<keyof FormReviewState> = ["status", "catatan"];

export function FormReview({ jurnal, onBerhasil, onBatal }: FormReviewProps) {
    const [status, setStatus] = useState<StatusReview>("sudah");
    const [catatan, setCatatan] = useState(jurnal.catatan ?? "");
    const [errorsKlien, setErrorsKlien] = useState<FormReviewErrors>({});
    const review = useReviewJurnal();

    const gagal = review.error ? ringkasGagal(review.error, KOLOM_REVIEW) : null;
    const errors: FormReviewErrors = { ...gagal?.kolom, ...errorsKlien };

    function pilihStatus(baru: StatusReview) {
        setStatus(baru);
        setErrorsKlien({});
        if (review.isError) review.reset();
    }

    const ubahCatatan: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
        setCatatan(e.target.value);
        setErrorsKlien({});
        if (review.isError) review.reset();
    };

    const kirim: FormEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();
        if (review.isPending) return;

        const hasil = validasiReview({ status, catatan });
        setErrorsKlien(hasil);
        if (hasil.catatan) {
            const elemen = e.currentTarget.elements.namedItem("catatan");
            if (elemen instanceof HTMLElement) {
                elemen.focus();
            }
            return;
        }

        const param: ParamReview =
            status === "sudah"
                ? { id: jurnal.id, statusReview: "sudah", catatan: catatan.trim() }
                : { id: jurnal.id, statusReview: "belum", catatan: catatan.trim() || undefined };

        try {
            await review.mutateAsync(param);
            onBerhasil();
        } catch {
            return;
        }
    };

    return (
        <form onSubmit={kirim} noValidate>
            {gagal !== null && gagal.umum.length > 0 && (
                <Alert tipe="bahaya">
                    {gagal.umum.map((pesan) => (
                        <p key={pesan}>{pesan}</p>
                    ))}
                    {gagal.laporan && <p>{gagal.laporan}</p>}
                </Alert>
            )}
            <div role="radiogroup" aria-label="Status review">
                <label>
                    <input
                        type="radio"
                        name="statusReview"
                        checked={status === "sudah"}
                        onChange={() => pilihStatus("sudah")}
                    />
                    Sudah direview
                </label>
                <label>
                    <input
                        type="radio"
                        name="statusReview"
                        checked={status === "belum"}
                        onChange={() => pilihStatus("belum")}
                    />
                    Belum direview
                </label>
            </div>
            {errors.status && <p role="alert">{errors.status}</p>}
            <Kolom
                nama="catatan"
                label={status === "sudah" ? "Catatan (wajib, minimal 5 karakter)" : "Catatan (opsional)"}
                jenis="textarea"
                nilai={catatan}
                onUbah={ubahCatatan}
                error={errors.catatan}
            />
            <Button type="submit" ukuran="sm" disabled={review.isPending}>
                {review.isPending ? "Menyimpan..." : "Simpan review"}
            </Button>
            <Button variant="secondary" ukuran="sm" onClick={onBatal}>
                Batal
            </Button>
        </form>
    );
}