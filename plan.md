# Kamba editorial commerce redesign

## Implementation approach
Continue the existing Kamba editorial direction on the website repository only. Preserve App Router routes, API client behavior, authentication guards, cart/checkout contracts, legal content, footer, brand assets, and backend-authoritative states. Improve the shared public header, reusable commerce cards, workspace shell, and the highest-traffic buyer surfaces first, then validate route rendering and responsive behavior.

The frontend remains a Next.js App Router application using the existing TypeScript, Tailwind 4, Lucide, API client, auth/cart contexts, and mock adapter. No new backend, database, endpoint, or business rule is introduced.

## Project structure
- `src/app`: route pages, layouts, route handlers, global and editorial styles.
- `src/components/layout`: public chrome and authenticated workspace shell.
- `src/components/marketplace` and `src/components/commerce`: discovery, store, service, product, cart, and checkout UI.
- `src/lib` and `src/context`: API/auth/cart contracts and shared state; unchanged unless a presentation fix requires it.
- `public`: existing Kamba logos, favicon, and approved local hero imagery.
- `docs`: route inventory, reference log, constraints, and progress notes.

## Design direction
Three candidate styles: Editorial marketplace (0.06); utility-first campus commerce (0.04); gallery-like local directory (0.03). Chosen: **editorial marketplace**.

- **Design movement:** Kadix/Tracecat-inspired editorial commerce adapted to Kamba's Nigerian hyperlocal marketplace.
- **Core principles:** strong typography; real media first; crisp section edges; practical discovery controls.
- **Color philosophy:** warm neutral canvas for calm browsing, forest green for actions and trust, gold for wayfinding and fulfilment moments.
- **Layout paradigm:** asymmetric editorial spreads that resolve into dense, useful discovery rows rather than repeated card grids.
- **Signature elements:** oversized display headlines, thin catalogue rules, image-led store/product panels.
- **Interaction philosophy:** feedback follows the real state mutation; controls stay touch-sized and keyboard-visible.
- **Animation:** 160–300ms controls, 360–480ms section reveals, no animation blocking, full reduced-motion support.
- **Typography system:** Space Grotesk for display and Plus Jakarta Sans for interface copy; compact uppercase eyebrow labels with restrained tracking.
- **Brand essence:** local commerce for people who want useful things and trusted services close by; warm, capable, grounded.
- **Brand voice:** direct Nigerian English. Example: “Find a store that feels close.” and “Your area has more to offer.”
- **Wordmark & logo:** preserve the existing Kamba horizontal and vertical assets; no replacement mark.
- **Signature brand color:** Kamba forest green `#24543B`, supported by existing gold `#B68B3B`.

## Constraints
Footer, FAQ, Terms and Privacy remain intact. Backend files stay read-only. Real API/auth/cart/checkout behavior remains authoritative. Prototype limitations are described rather than simulated.
