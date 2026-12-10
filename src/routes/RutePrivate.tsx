import { Navigate, Outlet, useLocation } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";
import { useAuth } from "../auth/useAuth";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import {AppShell} from "../components/ui/AppShell.tsx";

export function RutePrivat() {
    const { auth } = useAuth();
    const lokasi = useLocation();

    switch (auth.status) {
        case "memeriksa":
            return <p role="status">Memeriksa sesi...</p>;

        case "galat": {
            const laporan = kodeLaporan(auth.error);
            return (
                <Alert tipe="bahaya">
                    <p className={"mb-3"}>{pesanUntukPengguna(auth.error)}</p>
                    {laporan && <p>{laporan}</p>}
                    <Button onClick={() => window.location.reload()}>
                        Muat ulang
                    </Button>
                </Alert>
            );
        }

        case "keluar":
            return (
                <Navigate
                    to="/login"
                    replace
                    state={{ dari: lokasi.pathname + lokasi.search, sesiBerakhir: auth.sesiBerakhir === true }}
                />
            );

        case "masuk":
            return (
                <AppShell>
                    <Outlet />
                </AppShell>
            );
    }
}