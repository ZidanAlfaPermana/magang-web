import { Navigate, Route, Routes } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "./api/pesan";
import { useAuth } from "./auth/useAuth";
import { LayoutAplikasi } from "./components/layout/LayoutAplikasi";
import { Alert } from "./components/ui/Alert";
import { Button } from "./components/ui/Button";
import { HalamanLogin } from "./pages/HalamanLogin";
import { HalamanJurnal } from "./pages/HalamanJurnal";
import { HalamanDetailJurnal } from "./pages/HalamanDetailJurnal";
import { HalamanProfil } from "./pages/HalamanProfil";
import { Halaman404 } from "./pages/Halaman404";
import styles from "./App.module.css";

export default function App() {
    const { auth } = useAuth();

    if (auth.status === "memeriksa") {
        return (
            <div className={styles.halaman}>
                <p role="status">Memeriksa sesi...</p>
            </div>
        );
    }

    if (auth.status === "galat") {
        const laporan = kodeLaporan(auth.error);
        return (
            <div className={styles.halaman}>
                <Alert tipe="bahaya">
                    <p>{pesanUntukPengguna(auth.error)}</p>
                    {laporan && <p>{laporan}</p>}
                    <Button ukuran="sm" onClick={() => window.location.reload()}>
                        Muat ulang
                    </Button>
                </Alert>
            </div>
        );
    }

    return (
        <div className={styles.halaman}>
            <Routes>
                <Route path="/login" element={<HalamanLogin />} />
                <Route element={<LayoutAplikasi />}>
                    <Route index element={<Navigate to="/jurnal" replace />} />
                    <Route path="jurnal" element={<HalamanJurnal />} />
                    <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
                    <Route path="profil" element={<HalamanProfil />} />
                    <Route path="*" element={<Halaman404 />} />
                </Route>
            </Routes>
        </div>
    );
}