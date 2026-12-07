type HomeRowProps = {
  title: string;
  meta: string;
  sub: string;
};

/** One fact in a home cell (a job, a school): title and dates on one line, a line under them. */
export function HomeRow({ title, meta, sub }: HomeRowProps) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1.5 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <b className="text-lg leading-snug font-semibold tracking-[-0.02em]">{title}</b>
      <span className="label whitespace-nowrap">{meta}</span>
      <span className="col-span-full type-body-s text-muted">{sub}</span>
    </li>
  );
}
