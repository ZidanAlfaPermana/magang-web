import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { keApiError } from "../../api/errors";
import { useBuatJurnal } from "../../hooks/jurnal";
import { skemaFormJurnal } from "../../schema/jurnal";
import type { NilaiFormJurnal } from "../../schema/jurnal";
import { terapkanErrorServer } from "../../utils/errorForm";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Kolom } from "../ui/Kolom";

interface FormJurnalProps {
    onBerhasil: () => void;
}

const KOLOM: ReadonlyArray<Path<NilaiFormJurnal>> = [
    "kegiatan",
    "hambatan",
    "rencanaBesok",
    "linkCommit",
];

export function FormJurnal({ onBerhasil }: FormJurnalProps) {
    const buat = useBuatJurnal();

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<NilaiFormJurnal>({
        resolver: zodResolver(skemaFormJurnal),
        defaultValues: { kegiatan: "", hambatan: "", rencanaBesok: "", linkCommit: "" },
    });

    const kirim = handleSubmit(async (nilai) => {
        try {
            await buat.mutateAsync({
                kegiatan: nilai.kegiatan,
                rencanaBesok: nilai.rencanaBesok,
                hambatan: nilai.hambatan === "" ? undefined : nilai.hambatan,
                linkCommit: nilai.linkCommit === "" ? undefined : nilai.linkCommit,
            });
            reset();
            onBerhasil();
        } catch (err) {
            terapkanErrorServer(keApiError(err), setError, KOLOM);
        }
    });

    return (
        <form onSubmit={kirim} noValidate>
            {errors.root?.server?.message && (
                <Alert tipe="bahaya">
                    <p>{errors.root.server.message}</p>
                </Alert>
            )}
            <Kolom nama="kegiatan" label="Kegiatan hari ini" jenis="textarea" registrasi={register("kegiatan")} error={errors.kegiatan?.message} />
            <Kolom nama="hambatan" label="Hambatan (opsional)" jenis="textarea" registrasi={register("hambatan")} error={errors.hambatan?.message} />
            <Kolom nama="rencanaBesok" label="Rencana besok" jenis="textarea" registrasi={register("rencanaBesok")} error={errors.rencanaBesok?.message} />
            <Kolom nama="linkCommit" label="Link commit (opsional)" registrasi={register("linkCommit")} error={errors.linkCommit?.message} />
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan jurnal"}
            </Button>
        </form>
    );
}