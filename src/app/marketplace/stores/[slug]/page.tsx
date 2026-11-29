import { redirect } from 'next/navigation'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ product?: string }> }

export default async function LegacyStorefrontPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const suffix = query.product ? '?product=' + encodeURIComponent(query.product) : ''
  redirect('/store/' + encodeURIComponent(slug) + suffix)
}
