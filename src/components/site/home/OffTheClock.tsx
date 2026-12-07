import Link from 'next/link';

type Item = { label: string; hint: string; href: string };

/** The 2×2 grid of section links (each will open its room object in phase 2). */
export function OffTheClock({ items }: { items: Item[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5">
      {items.map((item) => (
        <li key={item.href} className="flex">
          <Link
            href={item.href}
            className="w-full card-hover rounded-md border border-line bg-surface-1 px-3.5 pt-3.5 pb-3 text-ink no-underline"
          >
            <b className="block text-sm font-medium">{item.label}</b>
            <span className="mt-0.5 block text-xs text-muted">{item.hint}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
