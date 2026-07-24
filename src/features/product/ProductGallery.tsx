import { useState } from 'react'

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0)

  return (
    <div className="product-gallery">
      <div className="gallery-main">
        <img src={images[active]} alt={`${name}، تصویر ${active + 1}`} />
        <span className="gallery-count">
          {(active + 1).toLocaleString('fa-IR')} / {images.length.toLocaleString('fa-IR')}
        </span>
      </div>
      <div className="gallery-thumbs" aria-label="تصاویر محصول">
        {images.map((image, index) => (
          <button
            type="button"
            key={image}
            className={active === index ? 'is-active' : ''}
            onClick={() => setActive(index)}
            aria-label={`نمایش تصویر ${(index + 1).toLocaleString('fa-IR')}`}
          >
            <img src={image} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}
