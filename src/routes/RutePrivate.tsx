import { Navigate, Outlet, useLocation } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";
import { useAuth } from "../auth/useAuth";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { AppShell } from "../components/ui/AppShell.tsx";

export function RutePrivat() {
    const { auth } = useAuth();
    const lokasi = useLocation();

    switch (auth.status) {
        case "memeriksa":
            return (
                <main
                    id="konten"
                    tabIndex={-1}
                    className="mx-auto max-w-5xl px-4 py-6 text-slate-900 dark:text-slate-100"
                >
                    <p role="status">Memeriksa sesi...</p>
                </main>
            );

        case "galat": {
            const laporan = kodeLaporan(auth.error);
            return (
                <main
                    id="konten"
                    tabIndex={-1}
                    className="mx-auto max-w-5xl px-4 py-6"
                >
                    <Alert tipe="bahaya">
                        <p className="mb-3">{pesanUntukPengguna(auth.error)}</p>
                        {laporan && <p>{laporan}</p>}
                        <Button onClick={() => window.location.reload()}>
                            Muat ulang
                        </Button>
                    </Alert>
                </main>
            );
        }

        case "keluar":
            return (
                <Navigate
                    to="/login"
                    replace
                    state={
                        auth.sengaja === true
                            ? undefined
                            : { dari: lokasi.pathname + lokasi.search, sesiBerakhir: auth.sesiBerakhir === true }
                    }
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