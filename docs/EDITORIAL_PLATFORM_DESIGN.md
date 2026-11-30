# Kamba Editorial Platform

## Information architecture

Kamba is organised around businesses, not separate product and service marketplaces. Every business has one public identity and one canonical storefront. A business may sell products, offer services, or do both.

- / is the editorial homepage.
- /store is the directory of all public businesses, with search, category and nearby filters.
- /store/[slug] is the canonical business profile, with products, services, location information and relevant actions.
- /store/[slug]?product=[id] is the canonical product detail state inside its owning business context.
- /community is portfolio-led discovery of people and their work. Cards lead to business profiles; requests use the existing service-request flow.
- /search is cross-site search across stores, products and service listings.
- /cart, /checkout, /orders, /account, /vendor/* and /admin/* retain their existing responsibilities.

## Legacy URLs

- /marketplace, /marketplace/stores and /marketplace/products redirect to /store.
- /marketplace/services redirects to /community.
- /marketplace/category/[slug] redirects to /search with the category as the query.
- Existing product and service detail URLs remain compatibility entry points.

## Visual direction

Preserve the horizontal logo, vertical logo, favicon, palette, Space Grotesk and Plus Jakarta Sans. Keep the warm neutral canvas, forest green and gold; do not introduce a blue/navy direction. Treat each page as an editorial spread: strong typographic hierarchy, asymmetric image/text compositions, generous whitespace, crisp section edges, real listing photography and compact controls. Product cards prioritise image, owning business, name and naira price. Store profiles feel like independent brand pages. Community discovery feels like a living portfolio, not a second storefront. Motion is purposeful, reduced-motion aware and never delays interaction. Compose mobile layouts intentionally and prevent horizontal overflow.

## Non-negotiable implementation boundaries

Website-only changes. Do not modify backend code, migrations, schema or API contracts. Reuse existing API, auth, cart, checkout, store, service and vendor hooks. Prices, stock, totals, delivery fees, payment, order, refund, payout, ownership and permissions remain backend-authoritative. Do not fabricate likes, follows, comments, video posts, ratings or creator metrics: the current backend has no social feed/graph contract. The community surface may use existing service portfolio media and real profile/request flows until those contracts exist. Preserve private address, coordinate, contact, identity-evidence and handover-code boundaries. Keep FAQ, Terms, Privacy, footer and support content intact. Use NGN and avoid unsupported universal same-day delivery claims.
