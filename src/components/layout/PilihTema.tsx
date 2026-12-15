import { useEffect } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";

type Tema = "terang" | "gelap" | "sistem";

function adalahTema(v: unknown): v is Tema {
    return v === "terang" || v === "gelap" || v === "sistem";
}

export function PilihTema() {
    const [tema, setTema] = useLocalStorage<Tema>("tema", "sistem", adalahTema);

    useEffect(() => {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const terapkan = () => {
            const gelap = tema === "gelap" || (tema === "sistem" && mq.matches);
            document.documentElement.classList.toggle("dark", gelap);
        };
        terapkan();
        mq.addEventListener("change", terapkan);
        return () => mq.removeEventListener("change", terapkan);
    }, [tema]);

    return (
        <label className="text-sm">
            <span className="sr-only">Tema tampilan</span>
            <select
                value={tema}
                onChange={(e) => {
                    const v = e.target.value;
                    if (adalahTema(v)) setTema(v);
                }}
                className="rounded border bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-800"
            >
                <option value="sistem">Ikuti sistem</option>
                <option value="terang">Terang</option>
                <option value="gelap">Gelap</option>
            </select>
        </label>
    );
}