import { redirect } from 'next/navigation'

export default function LegacyMarketplaceProductsPage() {
  redirect('/discover?type=products')
}
