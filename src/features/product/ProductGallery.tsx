import * as LayoutUI from '../../components/ui/layout'
import { Skeleton } from '../../components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '../../components/ui/dialog'
import { Button } from '../../components/ui/Controls'
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [cover, setCover] = useState('')
  const [active, setActive] = useState(0)

  const start = useRef(0)
  if (!images.length) return <LayoutUI.Paragraph>تصویر موجود نیست</LayoutUI.Paragraph>
  return (
    <Dialog>
      <LayoutUI.Box className="product-gallery">
        <LayoutUI.Box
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
          {cover !== images[active] && <Skeleton aria-hidden="true" className="sk-cover" />}
          <LayoutUI.Image
            key={active}
            onLoad={() => setCover(images[active])}
            onError={() => setCover(images[active])}
            src={images[active]}
            alt={`${name}، تصویر ${active + 1}`}
          />
          <DialogTrigger asChild>
            <Button className="expand-image" aria-label="بزرگ‌نمایی تصویر">
              <Maximize2 size={18} />
            </Button>
          </DialogTrigger>
          <LayoutUI.Text className="gallery-count" dir="ltr">
            {(active + 1).toLocaleString('fa-IR')} / {images.length.toLocaleString('fa-IR')}
          </LayoutUI.Text>
        </LayoutUI.Box>
        <DialogContent
          aria-describedby={undefined}
          dir="rtl"
          className="zoom"
          aria-label={name}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight')
              setActive((active + images.length - 1) % images.length)
            if (e.key === 'ArrowLeft') setActive((active + 1) % images.length)
          }}
        >
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <DialogClose asChild>
            <Button aria-label="بستن تصویر">
              <X />
            </Button>
          </DialogClose>
          <LayoutUI.Image src={images[active]} alt={name} />
          <LayoutUI.Box>
            <Button
              aria-label="قبلی"
              onClick={() => setActive((active + images.length - 1) % images.length)}
            >
              <ChevronRight />
            </Button>
            <Button
              aria-label="بعدی"
              onClick={() => setActive((active + 1) % images.length)}
            >
              <ChevronLeft />
            </Button>
          </LayoutUI.Box>
        </DialogContent>
        <LayoutUI.Box className="gallery-thumbs" aria-label="تصاویر محصول">
          {images.map((image, index) => (
            <Button
              type="button"
              key={image}
              className={active === index ? 'is-active' : ''}
              onClick={() => setActive(index)}
              aria-label={`نمایش تصویر ${(index + 1).toLocaleString('fa-IR')}`}
            >
              <LayoutUI.Image src={image} alt="" />
            </Button>
          ))}
        </LayoutUI.Box>
      </LayoutUI.Box>
    </Dialog>
  )
}
