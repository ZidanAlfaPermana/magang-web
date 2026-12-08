import { z } from "zod";

function urlValid(teks: string): boolean {
    try {
        const url = new URL(teks);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export const skemaFormJurnal = z.object({
    kegiatan: z
        .string()
        .trim()
        .min(10, "Kegiatan minimal 10 karakter")
        .max(2000, "Kegiatan maksimal 2000 karakter"),
    hambatan: z.string().trim().max(2000, "Hambatan maksimal 2000 karakter"),
    rencanaBesok: z
        .string()
        .trim()
        .min(5, "Rencana besok minimal 5 karakter")
        .max(2000, "Rencana besok maksimal 2000 karakter"),
    linkCommit: z
        .string()
        .trim()
        .refine((nilai) => nilai === "" || urlValid(nilai), "Link commit harus berupa URL yang valid"),
});

export type NilaiFormJurnal = z.infer<typeof skemaFormJurnal>;