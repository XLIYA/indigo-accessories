import { Button } from '../../components/ui/Controls'
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0)

  const zoom = useRef<HTMLDialogElement>(null)
  const start = useRef(0)
  if (!images.length) return <p>تصویر موجود نیست</p>
  return (
    <div className="product-gallery">
      <div
        className="gallery-main"
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - start.current
          if (Math.abs(delta) > 50)
            setActive((active + Math.sign(delta) + images.length) % images.length)
        }}
      >
        <img key={active} src={images[active]} alt={`${name}، تصویر ${active + 1}`} />
        <Button
          className="expand-image"
          aria-label="بزرگ‌نمایی تصویر"
          onClick={() => zoom.current?.showModal()}
        >
          <Maximize2 size={18} />
        </Button>
        <span className="gallery-count" dir="ltr">
          {(active + 1).toLocaleString('fa-IR')} / {images.length.toLocaleString('fa-IR')}
        </span>
      </div>
      <dialog
        className="zoom"
        ref={zoom}
        aria-label={name}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight')
            setActive((active + images.length - 1) % images.length)
          if (e.key === 'ArrowLeft') setActive((active + 1) % images.length)
        }}
      >
        <Button aria-label="بستن تصویر" onClick={() => zoom.current?.close()}>
          <X />
        </Button>
        <img src={images[active]} alt={name} />
        <div>
          <Button
            aria-label="قبلی"
            onClick={() => setActive((active + images.length - 1) % images.length)}
          >
            <ChevronRight />
          </Button>
          <Button aria-label="بعدی" onClick={() => setActive((active + 1) % images.length)}>
            <ChevronLeft />
          </Button>
        </div>
      </dialog>
      <div className="gallery-thumbs" aria-label="تصاویر محصول">
        {images.map((image, index) => (
          <Button
            type="button"
            key={image}
            className={active === index ? 'is-active' : ''}
            onClick={() => setActive(index)}
            aria-label={`نمایش تصویر ${(index + 1).toLocaleString('fa-IR')}`}
          >
            <img src={image} alt="" />
          </Button>
        ))}
      </div>
    </div>
  )
}
