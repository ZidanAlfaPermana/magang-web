import { z } from "zod";

export const skemaFormLogin = z.object({
    email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
    password: z.string().min(1, "Password wajib diisi"),
});

export type NilaiFormLogin = z.infer<typeof skemaFormLogin>;