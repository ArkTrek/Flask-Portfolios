# Footer insectoid

The entire public footer is now the insectoid habitat. A transparent absolute canvas overlays the footer, replacing the earlier small card. It is clipped to the footer bounds and never escapes onto the rest of the page. Existing navigation, direct channels, legal links, routes, and backend code are unchanged. The Arminx pages keep their original footer-free layout.

## Files

- templates/base.html: conditional asset includes and one footer partial include.
- templates/partials/footer-insectoid.html: full-footer transparent overlay, accessible pause button, and decorative canvas.
- static/css/footer-insectoid.css: component-scoped styles. Colors match the existing palette: signal red #FF334B, amber #FFB300, cyan #06B6D4, and charcoal.
- static/js/footer-insectoid.js: autonomous stepping and rendering. No external dependencies, network requests, text consumption, overlays, or pointer-following behavior.
- tests/footer-insectoid.test.cjs: dependency-free animation tests. Run with node tests/footer-insectoid.test.cjs. Node is only used for tests, not by the website.

The overlay fills the existing footer width and height without adding layout space or changing its columns. Pointer events pass through the canvas to the existing links; only the small pause button receives input. ResizeObserver scales the body and limbs together as the footer changes size, including the tall stacked mobile layout. A safety margin keeps the whole silhouette inside the footer. Rendering is capped at 60fps (30fps with reduced motion) and 2× pixel density. The animation stops when offscreen or in a hidden tab. The insect autoplays when visible with fast burst-and-turn scurrying: 170 scaled pixels/second nominal speed, short 40–170ms rests, rapid turns, and quick planted-foot steps. The requested fast setting is not speed-throttled by reduced-motion preferences; Pause remains available.

## Preview and deployment

An isolated footer preview is running at http://localhost:5002/; the 390px device preview is at http://localhost:5002/device/390. It renders the real shared layout with preview context, not the full portfolio routes or Firebase backend. No production deployment was made.

Deploy the updated base template, new partial, CSS, and JavaScript together, then reload the Flask process so cached templates refresh. Increment the asset version query strings in base.html after later changes. No Python dependencies were added or changed.

A pre-edit base.html snapshot is stored at .local-backups/base.before-footer-insectoid.html. This local backup directory is ignored by Git.

## Natural gait (asset version 5)

Legs no longer use synchronized tripod groups. Each leg has its own strain threshold, step duration, recovery interval, and fixed stance position. A leg plans a predicted landing point as the body translates and turns, and follows a curved swing before planting. Neighbor awareness limits unnecessary simultaneous lifts while allowing urgent reach corrections. Smooth acceleration, damped turning, a subtle body bob, and asynchronous antenna motion soften the fast scurry.
