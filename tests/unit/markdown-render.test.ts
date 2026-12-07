import { describe, it, expect } from "vitest";
import { renderUntrustedMarkdown } from "@lib/markdown/render";

describe("renderUntrustedMarkdown (XSS prevention)", () => {
  it("strips <script> tags entirely", () => {
    const html = renderUntrustedMarkdown("Hello <script>alert(1)</script> world");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("alert(1)");
  });

  it("strips inline event handler attributes", () => {
    const html = renderUntrustedMarkdown(
      '<img src="x" onerror="alert(1)">'
    );
    expect(html).not.toContain("onerror");
  });

  it("strips javascript: URLs from links", () => {
    const html = renderUntrustedMarkdown("[click me](javascript:alert(1))");
    expect(html).not.toContain("javascript:");
  });

  it("preserves safe, allow-listed formatting", () => {
    const html = renderUntrustedMarkdown("**bold** and a [link](https://example.com)");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain('href="https://example.com"');
  });
});
