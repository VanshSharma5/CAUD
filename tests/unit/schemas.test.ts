import { describe, it, expect } from "vitest";
import { personSchema } from "@schemas/person.schema";
import { serviceSchema } from "@schemas/service.schema";
import { workshopSchema } from "@schemas/workshop.schema";
import { idSchema, slugSchema, localImagePathSchema } from "@schemas/common.schema";
import { contactRequestSchema } from "@schemas/contact.schema";

describe("common.schema", () => {
  it("accepts valid kebab-case ids and slugs", () => {
    expect(idSchema.safeParse("vansh-sharma").success).toBe(true);
    expect(slugSchema.safeParse("vansh-sharma").success).toBe(true);
  });

  it("rejects ids/slugs with invalid characters", () => {
    expect(idSchema.safeParse("Amara_Osei").success).toBe(false);
    expect(slugSchema.safeParse("amara--osei-").success).toBe(false);
  });

  it("only accepts local image paths under the allowed folders", () => {
    expect(
      localImagePathSchema.safeParse("/images/avatars/person.svg").success
    ).toBe(true);
    expect(
      localImagePathSchema.safeParse("https://evil.example.com/x.png").success
    ).toBe(false);
    expect(
      localImagePathSchema.safeParse("/images/uploads/x.png").success
    ).toBe(false);
  });
});

describe("person.schema", () => {
  const base = {
    id: "test-person",
    slug: "test-person",
    name: "Test Person",
    roles: ["backend-developer"] as const,
    headline: "A test headline",
    bio: "A test bio.",
    avatar: "/images/avatars/test-person.svg",
    isDummy: true as const,
  };

  it("parses a minimal valid person and applies defaults", () => {
    const result = personSchema.parse(base);
    expect(result.skillIds).toEqual([]);
    expect(result.social).toEqual([]);
    expect(result.listed).toBe(true);
  });

  it("rejects a person with no roles", () => {
    const result = personSchema.safeParse({ ...base, roles: [] });
    expect(result.success).toBe(false);
  });

  it("rejects isDummy: false (must always be true)", () => {
    // @ts-expect-error intentionally invalid for the test
    const result = personSchema.safeParse({ ...base, isDummy: false });
    expect(result.success).toBe(false);
  });
});

describe("service.schema", () => {
  it("rejects an unknown pricing model", () => {
    const result = serviceSchema.safeParse({
      id: "svc",
      slug: "svc",
      title: "Service",
      category: "development",
      summary: "summary",
      description: "description",
      ownerId: "vansh-sharma",
      pricing: { model: "subscription", display: "$10" },
      isDummy: true,
    });
    expect(result.success).toBe(false);
  });
});

describe("workshop.schema", () => {
  it("coerces a valid ISO date string into a Date", () => {
    const result = workshopSchema.parse({
      id: "ws",
      slug: "ws",
      title: "Workshop",
      summary: "summary",
      hostId: "vansh-sharma",
      format: "online",
      level: "beginner",
      date: "2027-01-01T00:00:00.000Z",
      durationMinutes: 60,
      isDummy: true,
    });
    expect(result.date).toBeInstanceOf(Date);
  });
});

describe("contact.schema", () => {
  it("accepts a well-formed contact request", () => {
    const result = contactRequestSchema.safeParse({
      name: "Jane Doe",
      email: "jane@example.com",
      subject: "Hello",
      message: "A message.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = contactRequestSchema.safeParse({
      name: "Jane Doe",
      email: "not-an-email",
      subject: "Hello",
      message: "A message.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an oversized message (DoS/abuse guard)", () => {
    const result = contactRequestSchema.safeParse({
      name: "Jane Doe",
      email: "jane@example.com",
      subject: "Hello",
      message: "x".repeat(5000),
    });
    expect(result.success).toBe(false);
  });

  it("defaults the honeypot field to empty when omitted", () => {
    const result = contactRequestSchema.parse({
      name: "Jane Doe",
      email: "jane@example.com",
      subject: "Hello",
      message: "A message.",
    });
    expect(result.company).toBe("");
  });
});
