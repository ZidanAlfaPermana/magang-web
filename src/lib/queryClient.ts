import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            retry: (jumlahGagal, error) => {
                if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
                return jumlahGagal < 2;
            },
        },
    },
});