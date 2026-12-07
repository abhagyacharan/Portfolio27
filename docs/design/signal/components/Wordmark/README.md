# Wordmark

The hero name set enormous, one span per letter, so each letter swells from weight 300 to 800 and turns signal under the cursor while its neighbours swell to 560. Comes with the Ticker, a highlighted word that cycles.

- `<p class="sg-wordmark" aria-hidden="true"><span>A</span>…<span class="sg-dot">.</span></p>`: purely decorative, so put the real name in an `<h1>` nearby. Up to six letters plus the dot get a staggered rise on load.
- It sizes itself with `clamp(140px, 38vw, 420px)`. Override `font-size` for smaller placements.
- Ticker: `.sg-ticker > .sg-ticker-in > span × 5`, which is four words then the first again for a seamless loop, highlighted in signal with ink text. Hide it with `aria-hidden` and add an `.sg-sr` sentence listing the words.
- Use the wordmark once per site, in the hero, and the ticker once per page.
