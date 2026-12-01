# Kamba discovery-network redesign outcomes

- [x] **Public homepage entrance:** The homepage explains that Kamba connects people with independent stores, services, and local talent; it offers clear Explore stores, Discover, Search, and Open your store actions; it uses the supplied Kamba imagery and real API-backed content where available; it does not invent live users, sales, ratings, testimonials, followers, or verification claims.

- [x] **Canonical discovery routes:** `/stores` is the public store directory and `/discover` is the mixed discovery surface for stores, services, products, and categories. Existing `/store`, `/community`, `/marketplace/stores`, and `/marketplace/products` entry points continue to resolve without breaking existing links, while store profiles remain owned by `/store/[slug]`.

- [x] **Store directory experience:** The directory supports store search, category filtering, nearby sorting only after location permission, loading/error/empty states, strong store identity cards, and links to the owning store profile using returned slugs.

- [x] **Mixed discovery experience:** Discovery distinguishes stores, services, and products; supports useful category/query filtering; links products back to their owning store/product route where the existing backend contract provides it; and communicates clearly when data or activity is unavailable.

- [x] **Public shell and voice:** Header and footer navigation point to canonical discovery routes while retaining cart, authentication, account, vendor, FAQ, Terms, Privacy, and help routes. Copy uses concise, natural Nigerian English and the existing green/gold Kamba visual system with Space Grotesk and Plus Jakarta Sans.

- [x] **Commerce and protected-flow compatibility:** Existing store profiles, product/service details, search, cart, checkout, payment, orders, authentication, vendor onboarding/workspaces, delivery, pickup, notifications, legal pages, SEO metadata, and same-origin API behavior remain intact; no backend repository files are changed.

- [x] **Verification and handoff:** The website passes TypeScript, lint/build checks to the extent of existing repository debt; the route manifest matches source routes; responsive public pages are inspected via HTTP and local rendering; the redesign branch is committed and pushed without merging to the default branch; limitations and changed files are documented.
