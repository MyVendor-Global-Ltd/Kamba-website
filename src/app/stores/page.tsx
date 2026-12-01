import '../editorial-discovery.css'
import StoreDirectory from '@/components/store/StoreDirectory'

export const metadata = {
  title: 'Stores around you',
  description: 'Discover independent stores and businesses on Kamba.',
}

export default function StoresPage() {
  return <StoreDirectory />
}
