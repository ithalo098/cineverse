import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Os testes nunca dependem de internet: o enriquecimento de pôsteres
// (iTunes/TVmaze) fica desligado por padrão. O teste de integração de
// pôsteres liga explicitamente e mocka o fetch.
process.env.DISABLE_POSTER_ENRICHMENT = "true";

// Vitest roda com globals: false, então o auto-cleanup do Testing Library
// precisa ser registrado explicitamente.
afterEach(() => {
  cleanup();
});
