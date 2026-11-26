# Design stack animation — archived prototype

Archived on 2026-11-26 at the owner's request. This is the final smooth 1.6-second experiment, retained for reuse rather than enabled on the portfolio website.

## Sequence

- Six project rectangles start stacked on the same horizontal centerline.
- All rectangles spread to the right together, with continuous velocity and acceleration.
- They shrink into their corresponding bottom navigation icons. Navigation is hidden until this handoff.
- The first full-size project fades in, then normal horizontal scrolling resumes.
- Total configured duration: 1600 ms (40 ms lead, 600 ms spread, 600 ms docking, 360 ms entrance).
- The replay button repeats the sequence. Reduced-motion preferences skip it.

## Preview locally

Run `node preview.mjs` from this directory, then open:

`http://127.0.0.1:3001/design-stack-test.html?instant=1#design`

All animation images and fonts are included. This archive preserves the original prototype HTML and JavaScript. Links to other portfolio pages require those pages in the same directory; they are outside this animation archive.

## Restore deliberately

Copy the prototype files and their dependencies into a local preview directory to experiment again. Do not replace the portfolio entry point or include the prototype script in the main page unless explicitly requested.

This archive branch does not change the production entry point and does not trigger the repository's main-branch publishing workflow.

![Expanded project overview](preview.jpg)
