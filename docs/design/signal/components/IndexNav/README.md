# IndexNav

The sticky top bar: a typeset brand on the left, a numbered index of sections or pages in the middle, and status plus one action on the right. A 2px signal line along its bottom edge fills as the page scrolls.

- Structure: `header.sg-nav > .sg-wrap.sg-nav-in > a.sg-brand + nav.sg-idx + .sg-nav-r + span.sg-progress`.
- Each index link is `<a><i>02</i>Work</a>`. Mark the current page with `aria-current="page"`, which fills it with ink.
- `.sg-progress` is driven by a CSS scroll timeline. Where that isn't supported it stays hidden; no script is needed.
- Phones: `.sg-idx` and anything marked `.sg-hide-phone` disappear, and `.sg-menu-btn` (any button) appears. Toggle a `.sg-menu` panel inside the nav with `aria-expanded`. Its links take the same `<i>` index and `aria-current`.
- The brand is the name in Bricolage at weight 800 with a signal full stop: `<b>Aela<span>.</span></b>`.
