import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest roda com globals: false, então o auto-cleanup do Testing Library
// precisa ser registrado explicitamente.
afterEach(() => {
  cleanup();
});
