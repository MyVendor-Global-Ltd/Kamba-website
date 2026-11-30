import { redirect } from 'next/navigation'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ product?: string }>
}

export default async function LegacyStorePage({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const product = query.product ? '?product=' + encodeURIComponent(query.product) : ''
  redirect('/store/' + encodeURIComponent(slug) + product)
}
