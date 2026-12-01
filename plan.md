# Kamba discovery-network redesign

## Implementation approach

Work only in `MyVendor-Global-Ltd/Kamba-website` on the dedicated `redesign/kamba-discovery-network` branch. Treat `MyVendor-Global-Ltd/Kamba` as a read-only contract reference. Keep the Next.js App Router, existing API client, authentication, cart context, checkout flow, vendor onboarding/workspaces, legal content, SEO helpers, and approved Kamba assets. The redesign focuses on the public discovery layer: make Kamba feel like one connected network of independent stores, services, and people without inventing activity or replacing backend contracts.

The frontend remains a Next.js App Router application using the existing TypeScript, Tailwind 4, Lucide, API client, auth/cart contexts, and development-only mock adapter. New public discovery components call the existing endpoints (`/vendors/stores`, `/vendors/services`, `/commerce/products`, `/marketplace/categories`) through `src/lib/api.ts`; if data is unavailable, the UI uses honest empty/error states rather than fabricated counts or testimonials.

Canonical public navigation is `/stores` for the store directory and `/discover` for mixed discovery. Existing `/store`, `/community`, `/marketplace/stores`, and `/marketplace/products` entry points remain compatible through redirects or preserved detail routes. Store profiles remain at `/store/[slug]`, and current product/service detail routes remain authoritative because the backend currently identifies products by stable IDs rather than public product slugs.

## Project structure

- `src/app/page.tsx`: public homepage entrance to the discovery network.
- `src/app/stores/page.tsx`: canonical store directory entry.
- `src/app/discover/page.tsx`: canonical mixed discovery entry.
- `src/components/home/discovery-home.tsx`: API-backed homepage sections and interaction states.
- `src/components/discovery/discovery-directory.tsx`: mixed store, service, and product discovery surface.
- `src/components/layout`: public header/footer and protected workspace shells; preserve auth and legal behavior.
- `src/app/editorial-discovery.css` and `src/app/globals.css`: responsive editorial styling and motion tokens.
- `src/lib/api.ts`, `src/lib/mock-api.ts`, `src/context`, `src/types`: existing contracts and state; no backend edits.
- `public`: supplied Kamba logos, favicon, and existing local editorial imagery.
- `docs`: route inventory, redesign progress, and handoff notes.

## Design direction

Three candidate styles: editorial neighbourhood atlas (0.06); practical campus commerce (0.04); independent-store gallery (0.03). Chosen: **editorial neighbourhood atlas**.

- **Design movement:** contemporary Nigerian editorial commerce with the clarity of a well-made local guide and the confidence of an independent-store catalogue.
- **Core principles:** make the place feel alive through real listings; lead with useful intent; let each business retain its own identity; keep every next step obvious.
- **Color philosophy:** warm paper tones make browsing feel calm and tactile; forest green signals trust and action; gold marks wayfinding and local character; orange remains an occasional highlight, never a competing brand colour.
- **Layout paradigm:** an asymmetric hero opening into horizontal discovery bands, editorial cards, and practical filter controls instead of an endless generic product grid.
- **Signature elements:** oversized split headlines; ruled catalogue sections with numbered eyebrows; dark-green image panels with warm-gold wayfinding marks.
- **Interaction philosophy:** search, filters, location permission, and links respond quickly; activity and verification labels only appear when supported by returned data; empty and error states are useful and non-alarming.
- **Animation:** restrained 160–320ms transitions, gentle image scale on hover, subtle section reveals, no forced carousels, and reduced-motion support.
- **Typography system:** Space Grotesk for expressive headlines and Plus Jakarta Sans for body/interface copy; compact uppercase eyebrows for orientation; no oversized text in dense transactional screens.
- **Brand essence:** a shared Nigerian discovery network where people find useful businesses nearby and businesses get their own place online; warm, clear, connected.
- **Brand voice:** concise Nigerian English. Examples: “Find what your community offers.” and “Open your store. Let people around you find it.”
- **Wordmark & logo:** preserve the supplied Kamba horizontal logo, vertical logo, and favicon; do not replace the brand mark.
- **Signature brand color:** Kamba forest green `#24543B`, supported by `#B68B3B` gold and the existing warm-neutral canvas.

## Constraints

Keep the backend repository read-only. Do not change business logic, schema, payment, escrow, order, delivery, pickup, payout, authentication, verification, or vendor workflow contracts. Do not present sample content as live activity. Preserve Terms, Privacy, FAQ, footer routes, existing detail URLs, same-origin API behavior, SEO/sharing behavior, and all protected workspaces. Do not merge directly into the default branch; deliver the dedicated branch and implementation report.
