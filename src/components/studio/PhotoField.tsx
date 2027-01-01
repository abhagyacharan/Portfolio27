'use client';

import { useRef, useState, type DragEvent } from 'react';
import { GripVertical, ImagePlus, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { altKey, moveTo, type DraftPhoto, type Problems } from '@/lib/studio/draft';
import { INPUT, Problem } from './Field';
import { useSortable } from './use-sortable';

type Value = { photos: DraftPhoto[]; cover: string };

async function send(file: File): Promise<DraftPhoto> {
  const body = new FormData();
  body.set('photo', file);
  const response = await fetch('/studio/photos', { method: 'POST', body });
  const answer = (await response.json().catch(() => ({}))) as { file?: string; message?: string };
  if (!answer.file) throw new Error(answer.message ?? 'It could not be added. Try again.');
  return { file: answer.file, alt: '', src: `/studio/photos/${answer.file}` };
}

/** The photos of an entry: add, put in order, describe, choose the cover, take out. */
export function PhotoField({
  value: { photos, cover },
  onChange,
  problems,
}: {
  value: Value;
  onChange: (change: (value: Value) => Value) => void;
  problems: Problems;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState(0);
  const [refused, setRefused] = useState<string[]>([]);
  const [over, setOver] = useState(false);

  const reorder = (change: (list: DraftPhoto[]) => DraftPhoto[]) =>
    onChange((value) => ({ ...value, photos: change(value.photos) }));
  const at = (list: DraftPhoto[], file: string) => list.findIndex((photo) => photo.file === file);
  const { held, item, handle } = useSortable({
    onMove: (file, to) => reorder((list) => moveTo(list, at(list, file), at(list, to))),
    onStep: (file, by) => reorder((list) => moveTo(list, at(list, file), at(list, file) + by)),
  });

  async function add(files: File[]) {
    if (files.length === 0) return;
    setRefused([]);
    setAdding((count) => count + files.length);
    // One after another, so they land in the order they were chosen.
    for (const file of files) {
      try {
        const photo = await send(file);
        onChange((value) =>
          at(value.photos, photo.file) >= 0
            ? value
            : { photos: [...value.photos, photo], cover: value.cover || photo.file },
        );
      } catch (error) {
        const why = error instanceof Error ? error.message : 'It could not be added.';
        setRefused((list) => [...list, `${file.name}: ${why}`]);
      }
      setAdding((count) => count - 1);
    }
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    void add([...event.dataTransfer.files]);
  }

  const takeOut = (file: string) =>
    onChange((value) => {
      const left = value.photos.filter((photo) => photo.file !== file);
      return { photos: left, cover: value.cover === file ? (left[0]?.file ?? '') : value.cover };
    });

  return (
    <section
      aria-labelledby="photos-title"
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={drop}
    >
      <h2 id="photos-title" className="type-title">
        Photos
      </h2>
      <p className="mt-1.5 max-w-[60ch] text-[15px] leading-[1.4] text-muted">
        They show in this order. Drag one by its handle, or use the arrow keys on it.
      </p>

      <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-x-4 gap-y-6">
        {photos.map((photo, index) => {
          const problem = problems[altKey(photo.file)];
          const field = `alt-${photo.file}`;
          return (
            <li
              key={photo.file}
              ref={item(photo.file)}
              className={cn('min-w-0', held === photo.file && 'opacity-55')}
            >
              <div
                className={cn(
                  'relative overflow-hidden rounded-[12px] bg-sunk outline-3 outline-offset-2 outline-transparent',
                  held === photo.file && 'outline-blue',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a local file, seen once */}
                <img
                  src={photo.src}
                  alt=""
                  draggable={false}
                  className="aspect-[4/3] w-full object-contain"
                />
                <button
                  type="button"
                  {...handle(photo.file)}
                  aria-label={`Move photo ${index + 1} of ${photos.length}`}
                  className="absolute top-2 left-2 flex h-11 cursor-grab touch-none items-center gap-1 rounded-[10px] bg-surface pr-3 pl-2 text-[15px] font-semibold text-ink tabular-nums -outline-offset-2 active:cursor-grabbing"
                >
                  <GripVertical aria-hidden="true" className="size-5" />
                  {index + 1}
                </button>
                <button
                  type="button"
                  onClick={() => takeOut(photo.file)}
                  aria-label={`Take out photo ${index + 1}`}
                  className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-ink -outline-offset-2"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
              <label className="mt-1 flex min-h-11 w-fit cursor-pointer items-center gap-2 text-[15px] font-medium">
                <input
                  type="radio"
                  name="cover"
                  checked={cover === photo.file}
                  onChange={() => onChange((value) => ({ ...value, cover: photo.file }))}
                  className="size-[18px] accent-blue"
                />
                Cover
              </label>
              <textarea
                id={field}
                rows={2}
                value={photo.alt}
                onChange={({ target }) =>
                  reorder((list) =>
                    list.map((one) =>
                      one.file === photo.file ? { ...one, alt: target.value } : one,
                    ),
                  )
                }
                placeholder="What is in it?"
                aria-label={`What is in photo ${index + 1}`}
                aria-invalid={Boolean(problem)}
                aria-describedby={problem ? `${field}-problem` : undefined}
                className={cn(INPUT, 'resize-none text-[15px]')}
              />
              <Problem id={`${field}-problem`}>{problem}</Problem>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            id="add-photos"
            onClick={() => picker.current?.click()}
            aria-describedby={problems.photos ? 'photos-problem' : undefined}
            className={cn(
              'flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-line-strong px-3 text-center text-[15px] leading-[1.3] font-semibold hover:border-ink',
              over && 'border-blue bg-sunk',
            )}
          >
            <ImagePlus aria-hidden="true" className="size-6 text-blue" />
            {adding > 0 ? `Adding ${adding}…` : 'Add photos, or drop them here'}
          </button>
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={({ target }) => {
              void add([...(target.files ?? [])]);
              target.value = '';
            }}
          />
        </li>
      </ul>
      <Problem id="photos-problem">{problems.photos}</Problem>
      <div role="status">
        {refused.map((line) => (
          <p key={line} className="mt-2 text-[15px] font-medium text-orange-text">
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
