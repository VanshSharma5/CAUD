/**
 * Astro's built-in Markdown/MDX rendering (content collections,
 * `entry.render()`) already escapes HTML and runs through `marked` +
 * `shiki` at BUILD time, over Git-reviewed content — not arbitrary runtime
 * user input, so it isn't a live XSS vector today.
 *
 * This module exists for the one case that *is* runtime, untrusted input:
 * if a future feature renders Markdown supplied by a site visitor at
 * request time (a comment, a workshop Q&A submission, etc.), it must go
 * through `renderUntrustedMarkdown` below, never through Astro's content
 * pipeline or a raw `marked.parse()` + `set:html`. Treat "we don't have
 * that feature yet" as a reason this file is small, not a reason to skip
 * writing it — the master instructions require safe Markdown rendering as
 * a module, and the moment someone adds a comments feature without reading
 * this file first is exactly how prototypes grow an XSS hole.
 */
import { marked } from "marked";
import DOMPurify from "dompurify";
import { JSDOM } from "jsdom";

const window = new JSDOM("").window;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const purify = DOMPurify(window as unknown as Window & typeof globalThis);

const ALLOWED_TAGS = [
  "p", "br", "strong", "em", "ul", "ol", "li", "a", "code", "pre",
  "blockquote", "h1", "h2", "h3", "h4",
];
const ALLOWED_ATTR = ["href", "title"];

/**
 * Renders Markdown that originated from an untrusted, runtime source (a
 * visitor-submitted field) into HTML safe to insert into the DOM.
 * 1. `marked` converts Markdown -> HTML with `mangle`/`headerIds` off.
 * 2. DOMPurify strips anything outside the explicit allow-list — no
 *    <script>, no event handler attributes, no `javascript:` URLs.
 * This is NOT currently called anywhere in the prototype (no such input
 * exists yet) — it's here so the first feature that needs it doesn't have
 * to invent this from scratch under deadline pressure. See
 * SECURITY.md "Markdown rendering".
 */
export function renderUntrustedMarkdown(rawMarkdown: string): string {
  const html = marked.parse(rawMarkdown, { async: false }) as string;
  return purify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });
}
