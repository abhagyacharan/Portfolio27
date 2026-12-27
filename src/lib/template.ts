/**
 * Fills `{name}` placeholders in a content string ("Open {label}"). Unknown placeholders are left
 * as they are so a typo in content shows up instead of disappearing.
 */
export function fillTemplate(pattern: string, values: Record<string, string>): string {
  return pattern.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? (values[key] ?? match) : match,
  );
}
