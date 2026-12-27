type Group = { group: string; items: string[] };
type ProjectLike = { slug: string; title: string; stack: string[] };

export type Tool = { name: string; /** Slugs of the projects that use it. */ usedBy: string[] };

/** Every tool in the stack with the projects that name it in their own. */
export function toolUse(
  stack: Group[],
  projects: ProjectLike[],
): { group: string; tools: Tool[] }[] {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  return stack.map(({ group, items }) => ({
    group,
    tools: items.map((name) => ({
      name,
      usedBy: projects
        .filter((project) => project.stack.some((item) => same(item, name)))
        .map(({ slug }) => slug),
    })),
  }));
}
