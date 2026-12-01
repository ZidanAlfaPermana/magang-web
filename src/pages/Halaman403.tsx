import { Link } from "react-router";
import { Kartu } from "../components/ui/Kartu";

export function Halaman403() {
    return (
        <Kartu judul="Akses ditolak">
            <p>Kamu tidak memiliki akses ke halaman ini.</p>
            <p>
                <Link to="/jurnal">Kembali ke daftar jurnal</Link>
            </p>
        </Kartu>
    );
}