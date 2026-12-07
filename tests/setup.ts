import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Rendered DOM must not leak between tests (jsdom test files only).
afterEach(() => {
  if (typeof document !== "undefined") cleanup();
});
