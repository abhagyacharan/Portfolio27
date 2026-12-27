/** "Vizhi Veekura (From "Think Indie")" is a name and an aside: what is in brackets at the end. */
export function splitTitle(title: string): { name: string; aside: string | null } {
  const [, name, aside] = /^(.*?\S)\s+([([].+[)\]])$/.exec(title.trim()) ?? [];
  return name && aside ? { name, aside } : { name: title.trim(), aside: null };
}

/** How large a title can be set and still leave room for the rest of the deck. */
export function titleSize(name: string): 'short' | 'long' | 'longest' {
  if (name.length <= 26) return 'short';
  return name.length <= 60 ? 'long' : 'longest';
}
