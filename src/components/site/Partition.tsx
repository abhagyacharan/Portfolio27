import { Section } from '@/components/ui';

/**
 * A plain grey band between a page's header and its content: a partition, no content. It stays
 * inside the frame's dashed side lines (not full bleed).
 */
export function Partition() {
  return <Section as="div" aria-hidden="true" className="h-10 bg-surface-alt rule-x" />;
}
