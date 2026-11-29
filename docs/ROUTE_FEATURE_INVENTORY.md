# Kamba Website Route & Feature Inventory

Audit baseline: website `main` commit `ace3c40` (`Keep Stitch storefront reference mobile-only (#87)`). Redesign branch: `redesign/kamba-complete-ui`. Backend source of truth: backend `main` commit `6abe948`.

## Public discovery and information

| Route | Existing responsibility |
| --- | --- |
| `/` | Marketplace homepage with product/store/service discovery and editorial sections |
| `/marketplace` | Marketplace landing/discovery |
| `/marketplace/products` | Product catalogue, search, filters, sorting, pagination |
| `/marketplace/products/[id]` | Product detail |
| `/marketplace/category/[slug]` | Category/subcategory discovery |
| `/marketplace/stores` | Store directory |
| `/marketplace/stores/[slug]` | Store detail route |
| `/store/[slug]` | Legacy/storefront-compatible store route |
| `/store/[slug]/product/[id]` | Store-scoped product detail route |
| `/marketplace/services` | Service directory |
| `/marketplace/services/[slug]` | Service detail |
| `/search` | Cross-marketplace search |
| `/faq` | Existing FAQ content; preserve content and sections |
| `/terms` | Existing Terms and Conditions; preserve content |
| `/privacy` | Existing Privacy Policy; preserve content |
| `/download` | App/download information |
| `/sell-online-in-nigeria` | Vendor acquisition/information page |

## Buyer commerce

| Route | Existing responsibility |
| --- | --- |
| `/cart` | Authenticated cart management and cart drawer integration |
| `/checkout` | Parent multi-store checkout, per-store fulfilment choice, address and authoritative totals |
| `/checkout/payment` | Payment initialization/instructions and pending/failure states; never fake success |
| `/orders` | Buyer order history |
| `/orders/confirmation` | Post-checkout confirmation |
| `/orders/[id]` | Child order detail, payment/delivery/refund state |
| `/orders/[id]/track` | Delivery tracking and receipt confirmation |
| `/orders/[id]/pickup` | Pickup journey; currently prototype-limited where backend contracts are absent |
| `/service-requests` | Buyer service request and quotation workflow |
| `/notifications` | Authenticated notification centre |

## Authentication and account

| Route | Existing responsibility |
| --- | --- |
| `/auth/login` | Email/password sign-in |
| `/auth/register` | Base account registration; preserve username/referral/password controls |
| `/auth/forgot-password` | Password reset start |
| `/auth/otp/verify` | OTP verification step where supported |
| `/auth/phone` | Phone workflow |
| `/auth/google` | Google auth entry |
| `/auth/profile` | Profile completion |
| `/auth/complete-profile` | Complete profile flow |
| `/auth/username/set` | Username setup |
| `/auth/success` | Auth success transition |
| `/auth/error` | Auth error state |
| `/account` | Account dashboard |
| `/account/*` | Account layout and nested account experiences |

## Vendor workspace

| Route | Existing responsibility |
| --- | --- |
| `/vendor/onboard` | Vendor onboarding flow |
| `/vendor/dashboard` | Vendor overview and operational summary |
| `/vendor/orders` | Vendor order processing |
| `/vendor/products` | Product catalogue management |
| `/vendor/products/new` | Product creation |
| `/vendor/products/[id]` | Product editing |
| `/vendor/store` | Store profile/settings |
| `/vendor/profile` | Vendor profile/business information |
| `/vendor/payments` | Payout/payment records and settings |
| `/vendor/pickup` | Pickup desk/prototype workflow |
| `/vendor/service` | Service profile management |
| `/vendor/service-requests` | Vendor service request and quote workflow |
| `/vendor/layout` | Protected vendor shell/navigation |

## Delivery, admin, and system

| Route | Existing responsibility |
| --- | --- |
| `/delivery` | Delivery provider application and assignment workflow |
| `/admin/vendors` | Admin vendor list |
| `/admin/vendors/[vendorId]` | Admin vendor detail |
| `/admin/liveness` | Restricted liveness review |
| `/admin/service-payment-disputes` | Admin service payment dispute dashboard |
| `/error` | Global error state |
| `/not-found` | Not-found state |
| `/loading` | Global loading state |
| `/api/*` | Same-origin proxy/API routes; preserve contracts |

## Shared architecture to preserve

- Next.js App Router with TypeScript and Tailwind CSS 4.
- Shared API access through `src/lib/api.ts`; authenticated requests use credentialed HttpOnly cookies and refresh handling.
- Shared auth state in `src/context/AuthContext.tsx`; cart state in `src/context/CartContext.tsx`; theme state in `src/context/ThemeContext.tsx`.
- Shared shells/components in `src/components/layout`, `src/components/commerce`, `src/components/marketplace`, `src/components/vendor`, and `src/components/ui`.
- Real backend mode and development-only mock mode are centrally selected by `src/lib/api.ts` and `src/lib/mock-api.ts`.
- Backend-authoritative values: product prices, stock, platform fee, delivery charges, checkout totals, payment status, order state, payout state, refund state, ownership and permissions.
- Public privacy boundaries: do not expose exact private addresses, precise coordinates, private contact numbers, liveness evidence, buyer drop-off details or verification codes.

## Verified backend boundaries affecting UI

- New marketplace checkout is `POST /api/v1/commerce/marketplace-checkouts` with one parent payment and independently fulfilled child orders per store.
- Payment only becomes successful after verified provider callback; current deployment/provider integration is not operationally verified.
- Buyer receipt confirmation and vendor handover-code verification are separate actions; buyer confirmation alone does not release payout.
- Pickup verification and production pickup token/QR contracts are not exposed to the current website backend; do not present prototype/local state as production success.
- Refund requests are child-order scoped, require admin approval, and may require rider return reporting plus vendor confirmation for Kamba-managed post-pickup returns.
- Live GPS tracking, proactive delay notifications, provider payouts and some partial-refund/remedy workflows remain incomplete; UI must describe these limits rather than simulate them.
