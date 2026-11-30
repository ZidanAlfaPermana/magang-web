import { useAuth } from "../auth/useAuth";
import { Kartu } from "../components/ui/Kartu";

export function HalamanProfil() {
    const { auth } = useAuth();

    return (
        <Kartu judul="Profil">
            {auth.status === "masuk" ? (
                <p>
                    {auth.pengguna.nama} ({auth.pengguna.email})
                </p>
            ) : (
                <p>Belum login.</p>
            )}
        </Kartu>
    );
}