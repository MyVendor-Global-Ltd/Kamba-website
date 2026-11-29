'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Props = { images: string[]; storeName: string; logoUrl?: string }

export function StorefrontSlideshow({ images, storeName, logoUrl }: Props) {
  const [activeIndex, setActiveIndex] = useState(0)
  const hasSlides = images.length > 0

  useEffect(() => {
    if (images.length < 2) return
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % images.length), 4800)
    return () => window.clearInterval(timer)
  }, [images])

  const move = (direction: number) => {
    if (!images.length) return
    setActiveIndex((index) => (index + direction + images.length) % images.length)
  }

  return (
    <div className="kvist-hero-visual kvist-store-slideshow" aria-label={storeName + ' photo slideshow'}>
      {hasSlides ? images.map((image, index) => (
        <img key={image + '-' + index} src={image} alt={storeName + ' — image ' + (index + 1)} aria-hidden={activeIndex !== index} loading={index === 0 ? 'eager' : 'lazy'} className={'kvist-store-slide ' + (activeIndex === index ? 'is-active' : '')} />
      )) : <div className="kvist-store-slide-fallback" />}
      <div className="kvist-store-slide-overlay" />
      {logoUrl && <div className="kvist-store-logo"><img src={logoUrl} alt={storeName + ' logo'} /></div>}
      <div className="kvist-hero-image-caption"><span>INSIDE {storeName.toUpperCase()}</span><span>{String(activeIndex + 1).padStart(2, '0')} / {String(Math.max(images.length, 1)).padStart(2, '0')}</span></div>
      {images.length > 1 && <>
        <div className="kvist-store-slide-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous store image"><ChevronLeft size={17}/></button><button type="button" onClick={() => move(1)} aria-label="Next store image"><ChevronRight size={17}/></button></div>
        <div className="kvist-store-slide-dots">{images.map((image, index) => <button key={image + '-' + index} type="button" aria-label={'Show image ' + (index + 1)} aria-current={activeIndex === index ? 'true' : undefined} onClick={() => setActiveIndex(index)} className={activeIndex === index ? 'is-active' : ''}/>)}</div>
      </>}
    </div>
  )
}
