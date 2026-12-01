export function ambilTujuan(state: unknown, bawaan: string = "/jurnal"): string {
    if (typeof state !== "object" || state === null || !("dari" in state)) return bawaan;

    const { dari } = state;
    if (typeof dari !== "string") return bawaan;

    const tidakAman =
        !dari.startsWith("/") ||
        dari.startsWith("//") ||
        dari.startsWith("/login") ||
        /[\\\s]/.test(dari);

    return tidakAman ? bawaan : dari;
}

export function adalahSesiBerakhir(state: unknown): boolean {
    return (
        typeof state === "object" &&
        state !== null &&
        "sesiBerakhir" in state &&
        state.sesiBerakhir === true
    );
}