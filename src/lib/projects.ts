type ProjectLike = { slug: string; placeholder: boolean };

/**
 * The project to link to after `slug`, in list order, wrapping round to the start.
 * Placeholders are skipped. Returns null when there is no other real project.
 */
export function nextProject<T extends ProjectLike>(projects: T[], slug: string): T | null {
  const real = projects.filter((project) => !project.placeholder);
  const index = real.findIndex((project) => project.slug === slug);
  if (real.length < 2) return null;
  if (index === -1) return real[0] ?? null;
  return real[(index + 1) % real.length] ?? null;
}
