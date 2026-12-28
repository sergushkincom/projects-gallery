# Projects gallery

## Goals

A static gallery of every live prototype from the profile README, with the same topic groups. Filters are multi-select, counted, keyboard accessible, and written into the URL. Search sits next to the filters, matches name, description, and topic, and highlights the hits. Each card opens a page for that prototype. The live demo and the repo stay available.

## Audience

Denys, and anyone who wants to open a prototype instead of reading a list: hiring teams, collaborators, and himself next month.

## Done

- Thirteen prototypes whose live URLs return 200, grouped as Agentic UI & AI agents, 3D & spatial, ERP & B2B tools, and Small tools & experiments.
- Designer cards where they exist. Real screenshots for Relative, Keyword Tracker, Grocery first order, and Lade.
- Filter chips, layout animation, light and dark, and a static Open Graph image.
- Instant search next to the filters. `/` focuses the field. Escape clears the query, then leaves the field. Matching text in the name and description is marked on the cards. The grid reflows as results change, and the count updates at once. If nothing matches, Reset filters clears the search and the topics.
- The selected filter is a pill that slides from chip to chip. The slide is instant when the visitor prefers reduced motion.
- On hover or keyboard focus the card strip slides up over the one-line description and topic dots, and the image scales slightly. Touch screens leave the description visible. Motion turns off when the visitor prefers reduced motion.
- On hover or keyboard focus the still crossfades into a short looping demo of that prototype, then returns to the still when the pointer or focus leaves. The clip loads only then, not on page load. Touch screens and reduced motion keep the still. Lade stays a still because it has no demo recording.
- The README opens with a still of the gallery and a short clip of the topic filters.
- Each prototype has a page at `/p/<slug>`. The gallery card opens it. The live demo and the repository stay on the card and on the page.
- Sharing a project link uses that prototype’s card as the Open Graph and Twitter image. The home page uses the static card at `/og-cover.png`.
- Opening a prototype grows its card image into the large picture on the page. Back shrinks that picture into the same card. The move is instant when the visitor prefers reduced motion, and browsers without view transitions just change pages.

## Next

- Replace the four screenshots with designed cards when those exist.
- Point the README live link at the production domain if it differs from `projects.sergushkin.dev`.

## Constraints

- Statically rendered. Project data lives in `data/projects.ts`. No live iframe on the card.
- Only URLs that return 200. healthcare-ui stays out. Profile entries with no live demo stay out.
- The page should stay light: paper grain instead of a WebGL shader, and images through `next/image`.
