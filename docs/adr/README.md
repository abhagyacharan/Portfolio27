# Architecture decision records

One short file per real decision: what we chose, what else we considered, and what it costs us.
Write a new one (copy `0000-template.md`, next number) whenever a choice would be hard to reverse or
would puzzle someone later. Never rewrite an old one; supersede it with a new one.

| # | Decision | Status |
|---|---|---|
| 0001 | [Next.js app, not a static HTML file](0001-nextjs-not-static-html.md) | accepted |
| 0002 | [Self-host with Docker on Oracle ARM; home server as staging](0002-self-host-docker-oracle.md) | accepted |
| 0003 | [Content in MDX and JSON files, validated with Zod; no CMS](0003-content-in-files.md) | accepted |
| 0004 | [SQLite for live-data cache and the Strava token; no Postgres or Redis](0004-sqlite-not-postgres-redis.md) | accepted |
| 0005 | [Refresh live data on request (stale-while-revalidate); no cron](0005-refresh-on-request.md) | accepted |
| 0006 | [React Three Fiber for the room; props from primitives first](0006-react-three-fiber.md) | superseded by 0024 |
| 0007 | [Route maps drawn as SVG; no map tiles](0007-svg-route-maps.md) | accepted |
| 0008 | [Music: curated list first, Last.fm optional](0008-music-curated-then-lastfm.md) | live source superseded by 0019 |
| 0009 | [Keep the prototype as a frozen reference](0009-keep-prototype.md) | accepted |
| 0010 | [Cloudflare Tunnel in front; no reverse proxy on the server](0010-cloudflare-tunnel.md) | accepted |
| 0011 | [shadcn/ui for interactive primitives, restyled to the site tokens](0011-shadcn-ui-components.md) | superseded by 0024 |
| 0012 | [Signal design system on a dashed box grid for the text site](0012-signal-design-system.md) | superseded by 0024 |
| 0013 | [Live pages revalidate every 60 s; routes reach the browser only projected](0013-revalidate-live-pages.md) | accepted |
| 0014 | [The hover preview uses an in-house tween, not gsap](0014-in-house-tween-no-gsap.md) | superseded by 0016 |
| 0015 | [The home prompt opens the room with React's `<ViewTransition>`](0015-view-transition-room-prompt.md) | superseded by 0017 |
| 0016 | [GSAP for the hover preview and the room zoom](0016-gsap-for-motion.md) | superseded by 0024 |
| 0017 | [The room is an overlay of the site layout, zoomed in and out in place](0017-room-overlay-stage.md) | superseded by 0024 |
| 0018 | [Desktop builds the room ahead of time](0018-warm-room-on-desktop.md) | superseded by 0024 |
| 0019 | [ListenBrainz, not Last.fm, for live music](0019-listenbrainz-for-live-music.md) | accepted |
| 0020 | [Album covers from the Cover Art Archive, served by the site](0020-album-covers-from-cover-art-archive.md) | accepted |
| 0021 | [Two tabs: Work and Life](0021-work-and-life-tabs.md) | accepted |
| 0022 | [Share Ledge's tunnel network on the Oracle VM](0022-share-ledges-tunnel-network.md) | superseded by 0023 |
| 0023 | [One tunnel connector for the whole VM](0023-one-tunnel-connector-on-the-vm.md) | accepted |
| 0024 | [Loose parts, and no 3D](0024-loose-parts-no-3d.md) | accepted |
| 0025 | [The commit calendar comes from the public GitHub profile](0025-contributions-from-the-public-profile.md) | accepted |
| 0026 | [A Studio on the owner's computer for rides and trips](0026-studio-on-the-laptop.md) | accepted |
| 0027 | [GitHub builds the image, the server pulls it](0027-github-builds-the-server-pulls.md) | accepted |
