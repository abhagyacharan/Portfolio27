# The Studio

A small app on your own computer for the rides and trips on Life: add one, edit one, put the photos in order,
look at the result, publish. It is not part of the website; only this computer can open it.

## Open it

Double-click **Portfolio Studio** on the desktop. A small window opens (minimised) and then your browser. Keep that window
open while you work; closing it stops the Studio.

No shortcut yet, or on a new computer: run this once in the project folder.

```
pnpm studio:shortcut
```

Without the shortcut: `pnpm studio`.

## Add or edit

1. **New ride** or **New trip**, or open one from the list. (An outing, like a gig, is a trip with another kind.)
2. Fill in the form. Leave the time of a ride empty if you did not time it.
3. Add photos: choose them, or drop them on the page. Drag them into order by the handle, pick the cover, and
   write what is in each one (people who cannot see it hear this line).
4. **Save.** That keeps it on this computer and shows the real page beside the form, on a laptop or a phone, by itself or on
   Life.

The list is in the order of Life. Drag an entry by its handle to move it; the first four also hang around the title.
A new entry goes to the top.

The Studio makes photos smaller (2000 px), turns them upright, and removes what the camera wrote inside, such as where
they were taken. JPEG, PNG and WebP work. Export iPhone photos (HEIC) as JPEG first.

## Publish

**Publish** shows what will go and asks once more. It saves the rides and trips to GitHub on `main`; GitHub checks and
builds the site, and the server picks it up. The top of the Studio says when it is live, usually after a few minutes.

- It only sends `content/rides/` and `public/rides/`. Other files you were changing stay as they are. Commits
  that already wait on `main` go too, and it names them first.
- The project folder has to be on the branch `main`. If it is not, it says so and sends nothing.

## Undo

- **Not published yet:** edit it again. Photos you took out and entries you removed are in `data/studio/removed/`.
- **Published:** every version is in git, so any of them can be brought back.

## If something is wrong

| It says | Do this |
|---|---|
| "Is the Studio window still open?" | Start it again from the desktop, then try once more |
| "Switch it to main, then publish" | Finish or set aside the work on the other branch, then `git switch main` |
| "GitHub has changes that do not fit" | `main` was changed in two places. Ask Claude to bring it up to date |
| "Sent, but the site does not show it yet" | Follow "See the progress": a red cross there names the check that failed |

## How it is made

Routes are the `*.studio.tsx` files in `src/app/studio/`, which count as pages only when `STUDIO=1` (`next.config.ts`).
Screens are in `src/components/studio/`, the form's rules in `src/lib/studio/`, files, photos and git in
`src/server/studio/`. Why: [ADR 0026](adr/0026-studio-on-the-laptop.md).
