import Image from 'next/image'
import Link from 'next/link'

export function KambaLogo({ className = '', iconSize = 34, href = '/', replace = false, vertical = false }: { className?: string; iconSize?: number; href?: string; replace?: boolean; vertical?: boolean }) {
  return (
    <Link href={href} replace={replace} className={`inline-flex shrink-0 items-center ${className}`} aria-label="Kamba home">
      <Image
        src={vertical ? '/kamba-vertical-logo.png' : '/kamba-horizontal-logo.png'}
        alt="Kamba"
        width={vertical ? Math.round(iconSize * 1.25) : Math.round(iconSize * 4.2)}
        height={vertical ? Math.round(iconSize * 1.8) : iconSize}
        priority
        className={vertical ? 'h-auto w-auto max-h-20 object-contain' : 'h-auto w-auto max-h-10 max-w-[160px] object-contain'}
      />
    </Link>
  )
}
