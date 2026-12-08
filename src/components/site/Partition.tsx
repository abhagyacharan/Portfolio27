import { Section } from '@/components/ui';

/** A plain grey band between a page's header and its content: a partition, no content. */
export function Partition() {
  return <Section as="div" band aria-hidden="true" className="h-10" />;
}
