import { Navigate, useLocation } from "react-router";
import { ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import { FormLogin } from "../components/auth/FormLogin";
import { Kartu } from "../components/ui/Kartu";

export function HalamanLogin() {
    const { auth } = useAuth();
    const lokasi = useLocation();

    if (auth.status === "memeriksa") {
        return <p role="status">Memeriksa sesi...</p>;
    }

    if (auth.status === "masuk") {
        return <Navigate to={ambilTujuan(lokasi.state)} replace />;
    }

    return (
        <main>
            <Kartu judul="Masuk">
                <FormLogin />
            </Kartu>
        </main>
    );
}