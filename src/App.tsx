import { Navigate, Route, Routes } from "react-router";
import { LayoutAplikasi } from "./components/layout/LayoutAplikasi";
import { RutePrivat } from "./routes/RutePrivate";
import { RuteRole } from "./routes/RuteRole";
import { HalamanLogin } from "./pages/HalamanLogin";
import { HalamanJurnal } from "./pages/HalamanJurnal";
import { HalamanDetailJurnal } from "./pages/HalamanDetailJurnal";
import { HalamanProfil } from "./pages/HalamanProfil";
import { HalamanMentorJurnal } from "./pages/HalamanMentorJurnal";
import { Halaman403 } from "./pages/Halaman403";
import { Halaman404 } from "./pages/Halaman404";
import styles from "./App.module.css";
import { HalamanJurnalBaru } from "./pages/HalamanJurnalBaru";

export default function App() {
    return (
        <div className={styles.halaman}>
            <Routes>
                <Route path="/login" element={<HalamanLogin />} />
                <Route element={<RutePrivat />}>
                    <Route element={<LayoutAplikasi />}>
                        <Route index element={<Navigate to="/jurnal" replace />} />
                        <Route path="jurnal" element={<HalamanJurnal />} />
                        <Route path="jurnal/baru" element={<HalamanJurnalBaru />} />
                        <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
                        <Route path="profil" element={<HalamanProfil />} />
                        <Route path="403" element={<Halaman403 />} />
                        <Route element={<RuteRole peran={["mentor"]} />}>
                            <Route path="mentor/jurnal" element={<HalamanMentorJurnal />} />
                        </Route>
                        <Route path="*" element={<Halaman404 />} />
                    </Route>
                </Route>
            </Routes>
        </div>
    );
}