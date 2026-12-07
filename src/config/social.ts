import { z } from "zod";
import { socialLinkSchema } from "@schemas/common.schema";

/** The platform's own social presence (footer icons) — distinct from each
 * Person's `social` array in src/data/people.ts, which belongs to that
 * individual. */
export const platformSocial = z.array(socialLinkSchema).parse([
  { platform: "github", url: "https://github.com/caud-platform" },
  { platform: "mastodon", url: "https://mastodon.social/@caud" },
  { platform: "bluesky", url: "https://bsky.app/profile/caud.example.com" },
]);
