import { cn } from '@/lib/cn';
import { splitMarks } from '@/lib/marks';

/** A large paragraph from content/, its marked words heavier and in one of the two colours. */
export function Marked({ text }: { text: string }) {
  return splitMarks(text).map((piece, index) =>
    piece.tone ? (
      <strong
        key={index}
        className={cn('font-bold', piece.tone === 'blue' ? 'text-blue' : 'text-orange-text')}
      >
        {piece.text}
      </strong>
    ) : (
      piece.text
    ),
  );
}
