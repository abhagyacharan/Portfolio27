# ArtTile

A square stand-in for artwork that hasn't arrived yet, such as album covers, project thumbnails or avatars. It's a flat field with one oversized numeral cropped off the corner, plus an optional disc or stripe shape.

- `.sg-art.sg-art--{signal|ink|alt|outline}` with an optional `.sg-art--disc` or `.sg-art--stripe`, and a `<b>` numeral inside. Mark it `aria-hidden`; the caption carries the meaning.
- Rotate through the four fills so neighbours differ, and use signal for no more than one in four.
- Swap in the real image (same radius, `object-fit: cover`) as soon as it exists.
- Never use gradients or photos of people as placeholders.
