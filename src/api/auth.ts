import { ApiError } from "./errors";
import { refreshSekali, request, setAccessToken } from "./client";
import type { LoginResponse, Peserta, PesertaResponse } from "./types";

export async function login(email: string, password: string): Promise<Peserta> {
    const body = await request<LoginResponse>("POST", "/login", { body: { email, password } });
    setAccessToken(body.data.accessToken);
    return body.data.peserta;
}

export async function ambilProfil(): Promise<Peserta> {
    const body = await request<PesertaResponse>("GET", "/peserta/me");
    return body.data;
}

export async function logout(): Promise<void> {
    await request<void>("POST", "/logout");
    setAccessToken(null);
}

export async function pulihkanSesi(): Promise<Peserta | null> {
    try {
        await refreshSekali();
    } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
    }
    return ambilProfil();
}