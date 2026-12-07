import { describe, it, expect, beforeEach, vi } from "vitest";
import { checkRateLimit } from "@lib/security/rateLimit";
import { getCspHeader, CSP_DIRECTIVES } from "@lib/security/headers";

describe("rateLimit", () => {
  it("allows requests up to the configured max within a window", () => {
    const key = `test-${Math.random()}`;
    const opts = { windowSeconds: 60, maxRequests: 3 };
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(false);
  });

  it("resets the count after the window elapses", () => {
    vi.useFakeTimers();
    const key = `test-window-${Math.random()}`;
    const opts = { windowSeconds: 1, maxRequests: 1 };
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(false);
    vi.advanceTimersByTime(1100);
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    vi.useRealTimers();
  });

  it("tracks separate keys independently (per-IP isolation)", () => {
    const opts = { windowSeconds: 60, maxRequests: 1 };
    expect(checkRateLimit("ip-a", opts).allowed).toBe(true);
    expect(checkRateLimit("ip-b", opts).allowed).toBe(true);
    expect(checkRateLimit("ip-a", opts).allowed).toBe(false);
  });
});

describe("security headers / CSP", () => {
  it("never includes 'unsafe-inline' or 'unsafe-eval' in script-src", () => {
    const scriptSrc = CSP_DIRECTIVES["script-src"] ?? [];
    expect(scriptSrc).not.toContain("unsafe-inline");
    expect(scriptSrc).not.toContain("unsafe-eval");
  });

  it("sets object-src to 'none' and frame-ancestors to 'none'", () => {
    expect(CSP_DIRECTIVES["object-src"]).toContain("'none'");
    expect(CSP_DIRECTIVES["frame-ancestors"]).toContain("'none'");
  });

  it("getCspHeader produces a single semicolon-delimited header string", () => {
    const header = getCspHeader();
    expect(header).toContain("default-src 'self'");
    expect(header.split(";").length).toBeGreaterThan(5);
  });
});
