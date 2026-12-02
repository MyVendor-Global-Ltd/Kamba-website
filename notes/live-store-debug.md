# Live storefront debugging notes

Checked on 2026-12-01/02:

- Store page: https://www.kamba.ng/store/kamba
  - Renders a custom storefront nav with Products, Services, About, Search and Bag, followed by the shared footer navigation. The custom nav is separate from the shared Kamba public header and is the source of duplicated navigation treatment.
  - Store page displays product `denim jeans`, one product, and links to the deep link below.
- Product deep link: https://www.kamba.ng/store/kamba?product=ab3f601c-98da-49e3-8b6b-3c386058a0c8
  - HTTP response is 200 and metadata includes title `denim jeans | Kamba | Kamba`.
  - Browser rendering showed `Something went wrong` with `Try again`.
  - Server HTML included initial product data for ID `ab3f601c-98da-49e3-8b6b-3c386058a0c8`, store slug `kamba-1`, and storefront slug `kamba`, proving the product exists and the failure is in the frontend product-detail handoff/rendering rather than a missing backend record.
- No backend files are to be changed; these notes are frontend debugging context only.
