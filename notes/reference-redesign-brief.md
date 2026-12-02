# Kamba reference redesign brief

## Direction

Redesign Kamba as a calm, mobile-first Nigerian discovery network with a practical marketplace core. The experience should help people discover independent stores, services, products, and local talent by need and place, then move confidently into a storefront or provider profile.

Combine commerce clarity from Jumia and Jiji—search, category context, price, availability, location, seller identity, trust, and durable filters—with Tradizeta and Kvist's local/editorial storytelling. Use Tracecat and Kadix as references for modular product-system discipline, clear states, focused calls to action, and responsive composition. Kamba must remain distinct from a retail superstore, classifieds clone, venture studio, or lifestyle brand.

## Shared patterns worth translating

- Compact global header with one prominent search entry, location scope or Nearby/Explore switch, account access, and one provider CTA.
- Hero that moves quickly from a Kamba-specific promise to search and two clear actions.
- Visible category shortcuts and section-level See all links. Essential destinations must not exist only inside a carousel.
- Listing cards with a stable metadata order: provider identity, location, title, price or price qualifier, category, media, and supported trust/status data.
- Progressive disclosure for long descriptions, additional media, filters, and provider details.
- Query-addressable discovery states where existing Kamba routing supports them.
- Editorial collection modules and shoppable context, but always subordinate to useful discovery.
- Explicit loading, empty, unavailable, error, signed-out, no-location, and no-results states.
- Storefronts with identity first, then supported actions, reassurance/context, offerings, about/trust, and policies/details.

## Kamba-owned system

Use Kamba's existing forest green/gold identity and supplied assets, not reference palettes or assets. Prefer a light neutral canvas, dark readable text, thin separators, compact radii, and accent/status colours used semantically. Preserve the existing Nigerian English voice and never invent prices, ratings, reviews, followers, sales, stock, verification, delivery promises, or guarantees.

Do not change backend schemas, APIs, permissions, ranking, verification operations, payments, inventory logic, provider workflows, authentication, or checkout. Consume only fields and actions already exposed by the website/backend.

## Reference URLs

- https://tradizeta.com.ng
- https://tradizeta.com.ng/welcome.html
- https://tradizeta.com.ng/index.html
- https://www.jumia.com.ng
- https://jiji.ng
- https://jiji.ng/cars
- https://jiji.ng/mobile-phones
- https://tracecat.com
- https://kadix.org
- https://www.kadix.org/
- https://demo.codeandchill.store/kvist/
- https://demo.codeandchill.store/kvist/shop
- https://demo.codeandchill.store/kvist/product/bolle-lounge-chair

## Implementation emphasis

The next pass should establish shared discovery primitives and responsive layout rules across the homepage, `/stores`, `/discover`, `/store/[slug]`, and product detail. Keep public browsing accessible before login, preserve existing deep links and protected flows, and validate representative loading/empty/error states along with the happy path.
