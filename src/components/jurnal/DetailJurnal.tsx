import { Link } from "react-router";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { useJurnal } from "../../hooks/jurnal";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { JurnalCard } from "./JurnalCard";

interface DetailJurnalProps {
    id: number;
}

export function DetailJurnal({ id }: DetailJurnalProps) {
    const query = useJurnal(id);

    switch (query.status) {
        case "pending":
            return <p role="status">Memuat jurnal...</p>;

        case "error": {
            const { error } = query;
            const laporan = kodeLaporan(error);
            const bisaDicoba = error.kode !== "NOT_FOUND" && error.kode !== "FORBIDDEN";
            return (
                <Alert tipe="bahaya">
                    <p>{pesanUntukPengguna(error)}</p>
                    {laporan && <p>{laporan}</p>}
                    {bisaDicoba && (
                        <Button ukuran="sm" onClick={() => query.refetch()}>
                            Coba lagi
                        </Button>
                    )}
                    <p>
                        <Link to="/jurnal">Kembali ke daftar jurnal</Link>
                    </p>
                </Alert>
            );
        }

        case "success":
            return (
                <>
                    <p>
                        <Link to="/jurnal">Kembali ke daftar jurnal</Link>
                    </p>
                    <JurnalCard jurnal={query.data} />
                </>
            );
    }
}