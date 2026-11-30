import { Navigate } from "react-router";
import { ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import { FormLogin } from "../components/auth/FormLogin";
import { Kartu } from "../components/ui/Kartu";

export function HalamanLogin() {
    const { auth } = useAuth();

    if (auth.status === "masuk") {
        return <Navigate to={ambilTujuan()} replace />;
    }

    return (
        <main>
            <Kartu judul="Masuk">
                <FormLogin />
            </Kartu>
        </main>
    );
}