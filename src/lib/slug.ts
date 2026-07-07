export function slugifyTitle(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function generatePromptSlug(title: string) {
  const base = slugifyTitle(title) || "prompt";
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}
