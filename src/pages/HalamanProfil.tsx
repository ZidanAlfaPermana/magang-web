import { useAuth } from "../auth/useAuth";
import { Kartu } from "../components/ui/Kartu";
import styles from "./HalamanProfil.module.css";

export function HalamanProfil() {
    const { auth } = useAuth();

    if (auth.status !== "masuk") return null;

    const p = auth.pengguna;

    return (
        <Kartu judul="Profil">
            <dl className={styles.daftar}>
                <dt>Nama</dt>
                <dd>{p.nama}</dd>
                <dt>Sekolah</dt>
                <dd>{p.sekolah}</dd>
                <dt>Email</dt>
                <dd>{p.email}</dd>
                <dt>Fase</dt>
                <dd>{p.fase}</dd>
                <dt>Role</dt>
                <dd>{p.role}</dd>
                <dt>Telepon</dt>
                <dd>{p.telepon ?? "Belum diisi"}</dd>
            </dl>
        </Kartu>
    );
}