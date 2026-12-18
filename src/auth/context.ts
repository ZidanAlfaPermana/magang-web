import { createContext } from "react";
import type { ApiError } from "../api/errors";
import type { Peserta } from "../api/types";

export type Peran = Peserta["role"];

export type StatusAuth =
    | { status: "memeriksa" }
    | { status: "masuk"; pengguna: Peserta }
    | { status: "keluar"; sesiBerakhir?: boolean; sengaja?: boolean }
    | { status: "galat"; error: ApiError };

export interface NilaiAuth {
    auth: StatusAuth;
    masuk: (email: string, password: string) => Promise<void>;
    keluar: () => Promise<void>;
}

export const AuthContext = createContext<NilaiAuth | null>(null);