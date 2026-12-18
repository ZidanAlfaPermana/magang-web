import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { login, logout, pulihkanSesi } from "../api/auth";
import { setAccessToken, setSesiBerakhirHandler } from "../api/client";
import { keApiError } from "../api/errors";
import { AuthContext } from "./context";
import type { StatusAuth } from "./context";
import {useQueryClient} from "@tanstack/react-query";

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [auth, setAuth] = useState<StatusAuth>({ status: "memeriksa" });
    const queryClient = useQueryClient();

    useEffect(() => {
        let dibatalkan = false;

        pulihkanSesi()
            .then((pengguna) => {
                if (!dibatalkan) {
                    setAuth(pengguna ? { status: "masuk", pengguna } : { status: "keluar" });
                }
            })
            .catch((err: unknown) => {
                if (!dibatalkan) {
                    setAuth({ status: "galat", error: keApiError(err) });
                }
            });

        return () => {
            dibatalkan = true;
        };
    }, []);

    useEffect(() => {
        setSesiBerakhirHandler(() => {
            queryClient.clear();
            setAuth({ status: "keluar", sesiBerakhir: true });
        });
        return () => setSesiBerakhirHandler(null);
    }, [queryClient]);

    const masuk = useCallback(
        async (email: string, password: string) => {
            const pengguna = await login(email, password);
            queryClient.clear();
            setAuth({ status: "masuk", pengguna });
        },
        [queryClient]
    );

    const keluar = useCallback(async () => {
        await logout().catch(() => undefined);
        setAccessToken(null);
        queryClient.clear();
        setAuth({ status: "keluar", sengaja: true });
    }, [queryClient]);

    const nilai = useMemo(() => ({ auth, masuk, keluar }), [auth, masuk, keluar]);

    return <AuthContext value={nilai}>{children}</AuthContext>;
}