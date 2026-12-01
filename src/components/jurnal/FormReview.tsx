import { useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import { reviewJurnal } from "../../api/jurnal";
import { keApiError } from "../../api/errors";
import type { Jurnal, StatusReview } from "../../api/types";
import type { StatusKirim } from "../../hooks/status";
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
    const [kirimStatus, setKirimStatus] = useState<StatusKirim>({ status: "diam" });

    const gagal = kirimStatus.status === "gagal" ? ringkasGagal(kirimStatus.error, KOLOM_REVIEW) : null;
    const errors: FormReviewErrors = { ...gagal?.kolom, ...errorsKlien };

    function pilihStatus(baru: StatusReview) {
        setStatus(baru);
        setErrorsKlien({});
        setKirimStatus((s) => (s.status === "gagal" ? { status: "diam" } : s));
    }

    const ubahCatatan: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
        setCatatan(e.target.value);
        setErrorsKlien({});
        setKirimStatus((s) => (s.status === "gagal" ? { status: "diam" } : s));
    };

    const kirim: FormEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();
        if (kirimStatus.status === "mengirim") return;

        const hasil = validasiReview({ status, catatan });
        setErrorsKlien(hasil);
        if (hasil.catatan) {
            const elemen = e.currentTarget.elements.namedItem("catatan");
            if (elemen instanceof HTMLElement) {
                elemen.focus();
            }
            return;
        }

        setKirimStatus({ status: "mengirim" });
        try {
            await reviewJurnal(jurnal.id, {
                statusReview: status,
                catatan: catatan.trim() || undefined,
            });
            onBerhasil();
        } catch (err) {
            setKirimStatus({ status: "gagal", error: keApiError(err) });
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
            <Button type="submit" ukuran="sm" disabled={kirimStatus.status === "mengirim"}>
                {kirimStatus.status === "mengirim" ? "Menyimpan..." : "Simpan review"}
            </Button>
            <Button variant="secondary" ukuran="sm" onClick={onBatal}>
                Batal
            </Button>
        </form>
    );
}