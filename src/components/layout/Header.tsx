interface HeaderProps {
    judul: string;
    namaPeserta: string;
}

export function Header({ judul, namaPeserta }: HeaderProps) {
    return (
        <header className="flex justify-between items-center py-4 px-6 bg-[var(--warna-utama)] text-gray-800 dark:text-white">
            <h1 className="m-0 text-xl">{judul}</h1>
            <p className="m-0 font-semibold">{namaPeserta}</p>
        </header>
    );
}