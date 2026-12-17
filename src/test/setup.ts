import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "./server";
import { aturLebarLayar } from "./viewport";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

beforeEach(() => {
    aturLebarLayar(0);
});

afterEach(() => {
    cleanup();
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    server.resetHandlers();
});

afterAll(() => server.close());