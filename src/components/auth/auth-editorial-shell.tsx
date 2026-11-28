import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react'
import { KambaLogo } from '@/components/layout/kamba-logo'

type Props = { children: ReactNode; eyebrow: string; title: string; description: string }

const visualTiles = [
  { image: 'photo-1529139574466-a303027c1d8b', label: 'Everyday finds', tone: 'auth-tile-sand' },
  { image: 'photo-1542291026-7eec264c27ff', label: 'Made to move', tone: 'auth-tile-blue' },
  { image: 'photo-1523275335684-37898b6baf30', label: 'Little details', tone: 'auth-tile-green' },
  { image: 'photo-1515886657613-9f3515b0c78f', label: 'Local style', tone: 'auth-tile-rose' },
]

export function AuthEditorialShell({ children, eyebrow, title, description }: Props) {
  return (
    <main className="auth-editorial min-h-[calc(100vh-2rem)]">
      <header className="auth-editorial-header">
        <Link href="/" className="auth-brand"><KambaLogo iconSize={34} href="/" /><span>KAMBA</span></Link>
        <Link href="/" className="auth-back"><ArrowLeft size={15} /> Back to Kamba</Link>
      </header>
      <div className="auth-editorial-grid">
        <section className="auth-form-panel">
          <div className="auth-form-intro">
            <p className="auth-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <div className="auth-form-content">{children}</div>
          <p className="auth-form-note"><Sparkles size={13} /> Your campus. Your people. Your Kamba.</p>
        </section>
        <aside className="auth-visual-panel" aria-label="Discover products from local businesses">
          <div className="auth-visual-heading"><span>MADE AROUND YOU</span><span><ShoppingBag size={13} /> LOCAL FINDS, ONE PLACE</span></div>
          <div className="auth-visual-grid">
            {visualTiles.map((tile, index) => (
              <div className={`auth-visual-tile ${tile.tone}`} key={tile.label}>
                <div className="auth-visual-image" style={{ backgroundImage: `url(https://images.unsplash.com/${tile.image}?auto=format&fit=crop&w=900&q=85)` }} />
                <span>{tile.label}</span>
                <small>0{index + 1}</small>
              </div>
            ))}
          </div>
          <div className="auth-visual-caption"><span>DISCOVER SOMETHING CLOSE.</span><ArrowRight size={17} /></div>
        </aside>
      </div>
    </main>
  )
}
