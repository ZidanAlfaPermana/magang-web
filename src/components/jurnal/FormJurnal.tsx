import { useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import { useBuatJurnal } from "../../hooks/jurnal";
import { ringkasGagal } from "../../utils/detailError";
import { validasiFormJurnal } from "../../utils/validasiJurnal";
import type { FormJurnalErrors, FormJurnalState } from "../../utils/validasiJurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kolom } from "../ui/Kolom";

interface FormJurnalProps {
    onBerhasil: () => void;
}

const NILAI_AWAL: FormJurnalState = {
    kegiatan: "",
    rencanaBesok: "",
    hambatan: "",
    linkCommit: "",
};

const URUTAN_KOLOM: ReadonlyArray<keyof FormJurnalState> = [
    "kegiatan",
    "hambatan",
    "rencanaBesok",
    "linkCommit",
];

export function FormJurnal({ onBerhasil }: FormJurnalProps) {
    const [nilai, setNilai] = useState<FormJurnalState>(NILAI_AWAL);
    const [errorsKlien, setErrorsKlien] = useState<FormJurnalErrors>({});
    const buat = useBuatJurnal();

    const gagal = buat.error ? ringkasGagal(buat.error, URUTAN_KOLOM) : null;
    const errors: FormJurnalErrors = { ...gagal?.kolom, ...errorsKlien };

    const ubah: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
        const { name, value } = e.target;
        setNilai((sebelumnya) => ({ ...sebelumnya, [name]: value }));
        setErrorsKlien((sebelumnya) => ({ ...sebelumnya, [name]: undefined }));
        if (buat.isError) buat.reset();
    };

    const kirim: FormEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();
        if (buat.isPending) return;

        const hasil = validasiFormJurnal(nilai);
        setErrorsKlien(hasil);

        const kolomSalah = URUTAN_KOLOM.find((kolom) => hasil[kolom]);
        if (kolomSalah) {
            const elemen = e.currentTarget.elements.namedItem(kolomSalah);
            if (elemen instanceof HTMLElement) {
                elemen.focus();
            }
            return;
        }

        try {
            buat.mutate(
                {
                    kegiatan: nilai.kegiatan.trim(),
                    rencanaBesok: nilai.rencanaBesok.trim(),
                    hambatan: nilai.hambatan.trim() || undefined,
                    linkCommit: nilai.linkCommit.trim() || undefined,
                },
                {
                    onSuccess: () => {
                        setNilai(NILAI_AWAL);
                        onBerhasil();
                    },
                }
            );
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
            <Kolom nama="kegiatan" label="Kegiatan hari ini" jenis="textarea" nilai={nilai.kegiatan} onUbah={ubah} error={errors.kegiatan} />
            <Kolom nama="hambatan" label="Hambatan (opsional)" jenis="textarea" nilai={nilai.hambatan} onUbah={ubah} error={errors.hambatan} />
            <Kolom nama="rencanaBesok" label="Rencana besok" jenis="textarea" nilai={nilai.rencanaBesok} onUbah={ubah} error={errors.rencanaBesok} />
            <Kolom nama="linkCommit" label="Link commit (opsional)" nilai={nilai.linkCommit} onUbah={ubah} error={errors.linkCommit} />
            <Button type="submit" disabled={buat.isPending}>
                {buat.isPending ? "Menyimpan..." : "Simpan jurnal"}
            </Button>
        </form>
    );
}