import { useSearchParams } from "react-router";
import type { StatusReview } from "../api/types";
import type { PilihanFilter } from "../components/jurnal/FilterJurnal";
import { PanelMentor } from "../components/jurnal/PanelMentor";
import { Kartu } from "../components/ui/Kartu";
import { bacaNomorPositif } from "../utils/url";

function bacaStatus(mentah: string | null): StatusReview | undefined {
    return mentah === "belum" || mentah === "sudah" ? mentah : undefined;
}

export function HalamanMentorJurnal() {
    const [params, setParams] = useSearchParams();
    const halaman = bacaNomorPositif(params.get("halaman")) ?? 1;
    const status = bacaStatus(params.get("status"));

    function ubahHalaman(baru: number) {
        const berikut = new URLSearchParams(params);
        berikut.set("halaman", String(baru));
        setParams(berikut);
    }

    function ubahStatus(pilihan: PilihanFilter) {
        const berikut = new URLSearchParams(params);
        berikut.delete("halaman");
        if (pilihan === "semua") {
            berikut.delete("status");
        } else {
            berikut.set("status", pilihan);
        }
        setParams(berikut);
    }

    return (
        <Kartu judul="Panel Mentor">
            <PanelMentor
                halaman={halaman}
                status={status}
                onUbahHalaman={ubahHalaman}
                onUbahStatus={ubahStatus}
            />
        </Kartu>
    );
}