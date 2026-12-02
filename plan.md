# Kamba reference-led discovery network redesign

## Implementation approach

Work only in `MyVendor-Global-Ltd/Kamba-website` on the dedicated `redesign/kamba-discovery-network` branch. Treat `MyVendor-Global-Ltd/Kamba` as a read-only contract reference. Keep the Next.js App Router, existing API client, authentication, cart context, checkout flow, vendor onboarding/workspaces, legal content, SEO helpers, and approved Kamba assets. This pass redesigns the public experience across the homepage, discovery directories, storefronts, and product-detail views without changing backend contracts.

The frontend remains a Next.js App Router application using the existing TypeScript, Tailwind 4, Lucide, API client, auth/cart contexts, and development-only mock adapter. Public discovery consumes the existing vendor, commerce, category, and storefront endpoints. If data is unavailable, the UI uses honest loading, empty, error, and unavailable states rather than fabricated counts, reviews, activity, prices, stock, followers, testimonials, or verification claims.

Canonical public navigation remains `/stores` for the store directory and `/discover` for mixed discovery. Existing `/store`, `/community`, `/marketplace/stores`, and `/marketplace/products` entry points remain compatible. Store profiles remain at `/store/[slug]`; product and service detail routes remain authoritative.

## Project structure

- `src/app/page.tsx`: public homepage entrance to the discovery network.
- `src/app/stores/page.tsx`: canonical store directory entry.
- `src/app/discover/page.tsx`: canonical mixed discovery entry.
- `src/app/store/[slug]/page.tsx`: public storefront and product query handoff.
- `src/app/marketplace/products/[id]/client-page.tsx`: product detail and commerce actions.
- `src/components/home/discovery-home.tsx`: API-backed homepage sections and interaction states.
- `src/components/discovery/discovery-directory.tsx`: mixed store, service, and product discovery surface.
- `src/components/store/StoreDirectory.tsx`: existing store directory implementation to preserve and bring into the shared visual system.
- `src/components/layout`: public header/footer and protected workspace shells; preserve auth and legal behavior.
- `src/app/editorial-discovery.css`, `src/app/kvist-editorial.css`, and `src/app/globals.css`: shared responsive visual system and storefront overrides.
- `src/lib/api.ts`, `src/lib/mock-api.ts`, `src/context`, `src/types`: existing contracts and state; no backend edits.
- `public`: supplied Kamba logos, favicon, and existing local editorial imagery.
- `notes`: reference research and implementation evidence.

## Design direction

Three candidate styles: practical local marketplace with editorial warmth (0.06); neighbourhood catalogue with commerce utility (0.04); restrained Nigerian product system (0.03). Chosen: **practical local marketplace with editorial warmth**.

- **Design movement:** a mobile-first Nigerian discovery network that combines high-signal marketplace utility with a calm local editorial guide.
- **Core principles:** lead with search and local relevance; keep commerce facts decision-ready and honest; balance editorial warmth with utility; support shoppers and independent providers in one connected network.
- **Color philosophy:** keep Kamba's forest green and gold as the ownable action and wayfinding system on a light neutral canvas. Use dark ink, thin rules, and semantic status colors. Do not copy the reference sites' palettes.
- **Layout paradigm:** a compact utility shell opens into search, location and visible category shortcuts. The homepage then alternates curated local bands with dense but legible listing grids. Storefronts put identity first, then practical offerings, trust/context, and a clear next action.
- **Signature elements:** a high-signal search bar; numbered/rule-led section headings with visible See all routes; listing cards with consistent identity/location/title/price metadata; editorial collection blocks that remain useful without hiding essential destinations.
- **Interaction philosophy:** browsing stays public and fast. Search, category, location, sort, and filters are understandable and shareable where current routing allows. High-intent actions may require auth, but discovery, sharing, and storefront access remain open.
- **Animation:** use restrained 160–320ms transitions, gentle image movement, accessible carousel controls only where helpful, and reduced-motion support. Do not make essential content carousel-only.
- **Typography system:** Space Grotesk for display headlines and Plus Jakarta Sans for interface/body. Use compact uppercase eyebrows only for orientation. Use readable type sizes in filters and transactional contexts.
- **Brand essence:** Kamba is a Nigerian network where people find useful independent businesses and providers nearby, while each provider gets a real place online; warm, practical, connected.
- **Brand voice:** concise Nigerian English. Examples: “Find what your area offers.” and “Open your store. Let people around you find you.”
- **Wordmark & logo:** preserve the supplied Kamba horizontal logo, vertical logo, and favicon. The public header uses the horizontal mark at a visible width.
- **Signature brand color:** Kamba forest green `#24543B`, supported by `#B68B3B` gold and the existing warm-neutral canvas.

## Reference translation

The study of Tradizeta, Jumia Nigeria, Jiji Nigeria, Tracecat, Kadix, and the Kvist demo informs principles only. Kamba may borrow layered discovery, contextual search, grouped filters, stable listing metadata, editorial collections, intent-specific CTAs, modular state design, and responsive prioritisation. It must not copy names, logos, slogans, exact layouts, proprietary assets, photography, claims, or reference-specific commerce promises.

## Constraints

Keep the backend repository read-only. Do not change business logic, schema, payment, escrow, order, delivery, pickup, payout, authentication, verification, inventory, ranking, or vendor workflow contracts. Do not present sample content as live activity. Preserve Terms, Privacy, FAQ, footer routes, existing detail URLs, same-origin API behavior, SEO metadata, sharing, cart, checkout, protected workspaces, and all supported account states. Do not merge directly into the default branch; deliver the dedicated branch and implementation report.
