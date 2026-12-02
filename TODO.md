# Kamba reference-led redesign outcomes

- [x] **Public discovery foundation:** The homepage explains that Kamba connects people with independent stores, services, products, and local talent; it offers clear Explore stores, Discover, Search, and provider actions; it uses real API-backed content where available; and it does not invent live users, sales, ratings, testimonials, followers, or verification claims.

- [x] **Canonical discovery routes:** `/stores` is the public store directory and `/discover` is the mixed discovery surface for stores, services, products, and categories. Existing `/store`, `/community`, `/marketplace/stores`, and `/marketplace/products` entry points continue to resolve without breaking existing links, while store profiles remain owned by `/store/[slug]`.

- [x] **Reference-led public visual system:** The public homepage, `/stores`, `/discover`, storefronts, and product detail share one Kamba-owned system inspired by the researched principles of Tradizeta, Jumia, Jiji, Tracecat, Kadix, and Kvist: compact utility shell, prominent search, visible category entry, rule-led sections, clear See all paths, honest commerce metadata, editorial collections, restrained motion, and responsive content prioritisation. No reference branding, exact layout, proprietary copy, or assets are copied.

- [x] **Search and discovery clarity:** Public discovery keeps search, category context, location scope, result counts, filters/sort where supported, clear/reset actions, and useful no-results/error states understandable on mobile and desktop. Essential destinations remain visible outside carousels.

- [x] **Storefront and product consistency:** Storefronts place business/provider identity first, followed by supported actions, offerings, contextual reassurance, and about/trust details. Product detail keeps media, title, price or quote framing, availability, owning store, primary action, sharing, wishlist, related products, and checkout behavior while using the shared visual system.

- [x] **Commerce and protected-flow compatibility:** Existing store profiles, product/service details, search, cart, checkout, payment, orders, authentication, vendor onboarding/workspaces, delivery, pickup, notifications, legal pages, SEO metadata, and same-origin API behavior remain intact; no backend repository files are changed.

- [x] **Responsive and state coverage:** Loading, empty, unavailable, error, signed-out, no-location, no-results, missing-image, and reduced-motion states are designed as part of the shared system. Mobile retains search, category, location, price, availability, identity, and primary action; desktop adds comparison density without changing the metadata order.

- [x] **Verification and handoff:** The website passes TypeScript and build checks, focused lint has no errors, the route manifest matches source routes, representative public pages are checked via HTTP/local rendering, the redesign branch is committed and pushed without merging to the default branch, and reference findings plus limitations are documented.
