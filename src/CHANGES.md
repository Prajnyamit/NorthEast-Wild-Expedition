# Performance + UX pass

## Speed
- lib/sheets.js: shared store; hero tab fetched first, core tabs next, detail tabs (itinerary, gallery, FAQ...) in background. UI renders as each group lands. localStorage stale-while-revalidate cache, so repeat visits are instant. Starts fetching at import time, before React mounts.
- lib/img.js + components/SmartImage.jsx: Drive images were served full-size; now requested at rendered width (srcset), fade in, shimmer placeholder, single fallback.
- Hero no longer paints a stock image and then swaps it (double download).
- lib/routes.js: route chunks prefetched when idle; hovering/touching a card warms the trek page chunk and its hero image. Fixes the lag after clicking a destination/experience.
- Reveal.jsx: one shared IntersectionObserver + CSS transition (was a framer-motion observer per card, 0.9s). Starts before the element is visible.
- Removed layout animations on Destinations filter, parallax on gallery, per-card spring hover. Grain overlay hidden on phones. content-visibility on below-fold sections.
- Skeletons instead of full-screen spinner / "Loading..." text on route change and data load.

## Layout
- Home destinations: 5 tiles (was all 10 at up to 540px), swipe carousel on phones.
- Home experiences: 7 tiles, 150-170px rows (was 180-200px, 400px tall hero tile).
- Trek cards: 16:10, tighter padding, 4 columns on wide screens, whole card clickable.
- Filter bar on Treks is one compact row (was a large heading card).
- Detail page heroes 62-70vh (was 85vh); section spacing reduced.

## Seasons
- lib/season.js parses "Mar – Jun · Sep – Nov", "Oct – Mar", "Winter", "All year" into months.
- Treks + Destinations: "In season · <month>" chip is the default view (falls back to All if none), plus Winter/Spring/Summer/Autumn filters. "In season" badge on cards, and on trek details.
- Home trek section shows this month's treks first.
- Navbar now has a Treks link (it was missing).
