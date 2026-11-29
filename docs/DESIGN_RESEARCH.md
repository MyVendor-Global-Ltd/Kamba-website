# Kamba Redesign — Reference Interaction Research

Research target: `https://demo.codeandchill.store/kvist/`, inspected in the isolated public browser at desktop viewport 1280×1100 on 29 November 2026. The reference was used for interaction quality, hierarchy, pacing and responsive intent only; Kamba branding, copy, product data and assets remain original.

## Observed interaction patterns

The page uses a fixed, translucent header with a compact wordmark, category links, account entry and a pill-shaped bag control. The header stays visually quiet while the content changes beneath it. Navigation is direct rather than hidden behind a large application dashboard, and the bag count updates immediately after an add action.

The hero is an editorial two-column composition: a warm neutral text panel on the left and a large product image panel on the right. The dominant headline is oversized and tightly set, while the supporting copy, primary/secondary actions and social-proof avatars sit low in the panel. The image panel carries the product story without competing with the headline.

The featured product add action produces three layers of feedback: the bag count changes, a compact bottom toast appears with the item name and a View bag action, and a small circular visual marker appears over the product image. The button itself uses a 300ms ease-out-expo transition and a pressed scale of 0.97. This is a strong model for Kamba cart feedback, but Kamba should preserve its real cart/API state and must not animate success before the backend confirms the mutation.

The page alternates between large editorial blocks and dense discovery rows. A category section uses one large tile beside smaller supporting tiles, giving the eye a clear entry point. The product section introduces a simple tab row, then presents consistent image-first cards with small badges, category labels, title, rating and price. The category filter is compact and stays close to the section heading instead of becoming a heavy sidebar.

A horizontal material/value ticker creates movement between discovery sections. Lower sections slow the page back down with a proof-led story, a promise grid, review quotes and a newsletter CTA. The footer is restrained and link-first rather than card-heavy.

## Visual principles to carry into Kamba

Kamba should use the same compositional discipline with its existing warm white, Kamba green and gold tokens. The page should have generous neutral space, one strong green action per region, and gold reserved for highlights, delivery/pickup cues or small promotional moments. Avoid turning every section into a green panel.

Kamba-specific editorial framing should focus on nearby student life: shops around campus, same-day local fulfilment where supported, pickup convenience and useful services. The copy should remain simple Nigerian English and avoid unsupported guarantees such as universal same-day delivery.

## Motion and accessibility constraints

Use purposeful motion only for state change and section entry. Recommended defaults are 180–300ms for controls, 360–480ms for reveal transitions, and a single smooth easing curve. Respect `prefers-reduced-motion`; never block an interaction with an entrance animation. Focus rings and keyboard access must remain visible.

For add-to-cart and save interactions, animate the UI affordance and toast only after the shared API/cart action resolves successfully. On failure, keep the item in its prior state and show the real error. Cart drawers should use an overlay and preserve focus/close behavior on mobile.

## Responsive intent

The reference is designed as a composition rather than a shrunken desktop grid. At narrow widths, the hero should become a deliberate vertical story, the large product panel should keep a useful crop, category tiles should become a horizontal or two-column scrollable discovery surface, and controls should remain at least touch-sized. Kamba’s existing responsive breakpoints and route behavior remain the source of truth for implementation.

## Implementation decisions for this branch

1. Keep all existing routes, API calls, backend contracts and role guards.
2. Improve shared public chrome and motion primitives before route-specific styling.
3. Make the homepage a functional marketplace entry point using real discovery components, not a static marketing-only landing page.
4. Reuse actual product/store media returned by the API; do not introduce unrelated videos into carousels.
5. Keep FAQ, footer, Terms and Privacy content intact.
6. Preserve prototype boundaries for pickup, service payments and unavailable backend workflows.
