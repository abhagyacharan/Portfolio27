# Marquee

A full-bleed signal band of large words that scrolls forever and pauses on hover. Use it as the loud separator between two sections.

- `.sg-marquee[aria-hidden=true] > .sg-marquee-track > span × 2n`: put the list in twice so the −50% loop is seamless. Each span ends with the eight-point asterisk SVG.
- It's decorative, so hide it from screen readers and don't put links in it.
- Use one per page at most. It's the page's big signal field, so don't put another signal tile in the same view.
- It runs on CSS alone and stops under reduced motion.
