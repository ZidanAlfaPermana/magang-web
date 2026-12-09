import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../utils/cn.ts";
import { Button } from "../ui/Button";
import { Header } from "./Header";
import styles from "./LayoutAplikasi.module.css";

export function LayoutAplikasi() {
    const { auth, keluar } = useAuth();
    const navigate = useNavigate();

    async function keluarDariAkun() {
        await keluar();
        navigate("/login", { replace: true });
    }

    const nama = auth.status === "masuk" ? auth.pengguna.nama : "Belum login";

    return (
        <>
            <Header judul="Jurnal Magang" namaPeserta={nama} />
            <nav aria-label="Utama" className={styles.menu}>
                <NavLink
                    to="/jurnal"
                    className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}
                >
                    Jurnal
                </NavLink>
                <NavLink
                    to="/profil"
                    className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}
                >
                    Profil
                </NavLink>
                {auth.status === "masuk" && auth.pengguna.role === "mentor" && (
                    <NavLink
                        to="/mentor/jurnal"
                        className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}
                    >
                        Panel Mentor
                    </NavLink>
                )}
                {auth.status === "masuk" ? (
                    <Button ukuran="sm" variant="secondary" onClick={keluarDariAkun}>
                        Keluar
                    </Button>
                ) : (
                    <NavLink
                        to="/login"
                        className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}
                    >
                        Masuk
                    </NavLink>
                )}
            </nav>
            <main>
                <Outlet />
            </main>
        </>
    );
}