import Link from 'next/link'
import { ArrowRight, Compass, Store, UsersRound } from 'lucide-react'

export const metadata = {
  title: 'About Kamba',
  description: 'Kamba connects people with independent stores, services and local talent in Nigeria.',
}

export default function AboutPage() {
  return <main className="network-info-page"><section className="network-info-hero"><div className="container"><p className="network-eyebrow"><Compass aria-hidden="true" /> ABOUT KAMBA</p><h1>Every business deserves to be <em>found.</em></h1><p>Kamba gives people, shops, businesses and service providers a place to establish their own online store and become discoverable by people around them.</p><div className="network-hero-actions"><Link href="/stores" className="network-button network-button--primary">Explore stores <ArrowRight aria-hidden="true" /></Link><Link href="/sell" className="network-button network-button--quiet">Open your store</Link></div></div></section><section className="container network-info-grid"><article><Store aria-hidden="true" /><p className="network-eyebrow">ONE STORE AT A TIME</p><h2>Your own identity, in a shared network.</h2><p>Each Kamba store has its own name, products, services, content and customer interactions. The network helps the right people discover it.</p></article><article><UsersRound aria-hidden="true" /><p className="network-eyebrow">MADE FOR COMMUNITY</p><h2>Find what people around you offer.</h2><p>Look for products, skilled people and useful services around your campus, neighbourhood or city. Browse first, then take the next step when it feels right.</p></article></section><section className="network-owner container"><div><p className="network-eyebrow">THE KAMBA IDEA</p><h2>More than a product list. A place for local businesses to be seen.</h2><p>We are building a discovery network where independent businesses can have a clear presence online and communities can find what is already happening around them.</p></div><div className="network-owner-aside"><strong>One network.<br />Many independent stores.</strong></div></section></main>
}
