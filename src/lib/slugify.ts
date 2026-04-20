import { randomBytes } from "crypto";

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  const suffix = randomBytes(3).toString("hex");
  return `${base}-${suffix}`;
}
