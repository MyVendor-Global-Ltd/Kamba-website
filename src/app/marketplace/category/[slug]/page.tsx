import { redirect } from 'next/navigation'

type Props = { params: Promise<{ slug: string }> }

export default async function LegacyCategoryPage({ params }: Props) {
  const { slug } = await params
  redirect('/search?q=' + encodeURIComponent(slug.replaceAll('-', ' ')))
}
