import type { ApiError } from "../api/errors";

export type StatusKirim =
    | { status: "diam" }
    | { status: "mengirim" }
    | { status: "gagal"; error: ApiError };