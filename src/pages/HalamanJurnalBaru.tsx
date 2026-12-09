import { Link, useNavigate } from "react-router";
import { FormJurnal } from "../components/jurnal/FormJurnal";
import { Kartu } from "../components/ui/Kartu";

export function HalamanJurnalBaru() {
    const navigate = useNavigate();

    return (
        <Kartu judul="Tulis Jurnal">
            <FormJurnal onBerhasil={() => navigate("/jurnal")} />
            <p>
                <Link to="/jurnal">Kembali ke daftar jurnal</Link>
            </p>
        </Kartu>
    );
}