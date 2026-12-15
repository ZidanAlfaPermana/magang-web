export function bacaNomorPositif(mentah: string | null | undefined): number | null {
    if (mentah === null || mentah === undefined || !/^[1-9]\d*$/.test(mentah)) return null;
    const nomor = Number(mentah);
    return Number.isSafeInteger(nomor) ? nomor : null;
}