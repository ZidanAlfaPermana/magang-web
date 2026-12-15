import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../utils/cn.ts";
import { Button } from "../ui/Button";
import { Header } from "./Header";

const classTautan = ({ isActive }) =>
    cn(
        "text-[var(--warna-utama)] no-underline py-1 border-b-2 border-transparent",
        "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--warna-utama)] focus-visible:outline-offset-2",
        isActive && "font-bold border-b-[var(--warna-utama)]"
    );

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
            <nav aria-label="Utama" className="flex flex-wrap items-center gap-4 py-3 px-6">
                <NavLink to="/jurnal" className={classTautan}>
                    Jurnal
                </NavLink>
                <NavLink to="/profil" className={classTautan}>
                    Profil
                </NavLink>
                {auth.status === "masuk" && auth.pengguna.role === "mentor" && (
                    <NavLink to="/mentor/jurnal" className={classTautan}>
                        Panel Mentor
                    </NavLink>
                )}
                {auth.status === "masuk" ? (
                    <Button variant="polos" onClick={keluarDariAkun}>
                        Keluar
                    </Button>
                ) : (
                    <NavLink to="/login" className={classTautan}>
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