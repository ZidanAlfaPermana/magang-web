import { vi } from "vitest";
import type { NilaiAuth, StatusAuth } from "../auth/context";
import { useAuth } from "../auth/useAuth";

export function aturAuth(auth: StatusAuth, keluar: NilaiAuth["keluar"] = vi.fn()): void {
    vi.mocked(useAuth).mockReturnValue({ auth, masuk: vi.fn(), keluar });
}