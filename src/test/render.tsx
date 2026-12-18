import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "../auth/AuthProvider";

interface OpsiRender {
    rute?: string;
    denganAuth?: boolean;
}

export function renderDenganProvider(ui: ReactElement, { rute = "/", denganAuth = false }: OpsiRender = {}) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    return {
        user: userEvent.setup(),
        client,
        ...render(
            <QueryClientProvider client={client}>
                <MemoryRouter initialEntries={[rute]}>
                    {denganAuth ? <AuthProvider>{ui}</AuthProvider> : ui}
                </MemoryRouter>
            </QueryClientProvider>
        ),
    };
}