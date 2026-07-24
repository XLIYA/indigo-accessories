import { ImagePlus, Plus, Save, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'
import type { Product, ProductSpec } from '../../lib/types'
import { addSpec } from './admin-utils'

interface ProductEditorProps {
  product?: Product
  onDone: () => void
}

export function ProductEditor({ product, onDone }: ProductEditorProps) {
  const { categories, saveProduct } = useStore()
  const [images, setImages] = useState(product?.images ?? [])
  const [specs, setSpecs] = useState<ProductSpec[]>(product?.specs ?? [])
  const [selectedCategories, setSelectedCategories] = useState(
    product?.categories.map((category) => category.id) ?? [],
  )
  const [uploading, setUploading] = useState(false)
  const specKeyRef = useRef<HTMLInputElement>(null)
  const specValueRef = useRef<HTMLInputElement>(null)

  async function handleImages(files: FileList | null) {
    if (!files?.length) return
    setUploading(true)
    const urls: string[] = []
    for (const file of Array.from(files)) {
      if (!supabase) {
        urls.push(URL.createObjectURL(file))
        continue
      }
      const path = `products/${crypto.randomUUID()}-${file.name}`
      const { error } = await supabase.storage.from('products').upload(path, file)
      if (!error) {
        urls.push(supabase.storage.from('products').getPublicUrl(path).data.publicUrl)
      }
    }
    setImages((current) => [...current, ...urls])
    setUploading(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name'))
    const slug = String(form.get('slug')).trim()
    saveProduct({
      id: product?.id,
      name,
      slug,
      price: Number(form.get('price')),
      description: String(form.get('description')),
      usageText: String(form.get('usageText')),
      images: images.length ? images : product?.images ?? [],
      categories: categories.filter((category) =>
        selectedCategories.includes(category.id),
      ),
      tags: String(form.get('tags'))
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      specs,
      inStock: form.get('inStock') === 'on',
      stockQuantity: Number(form.get('stockQuantity')),
      featured: form.get('featured') === 'on',
    })
    onDone()
  }

  return (
    <div className="admin-editor-backdrop" role="presentation">
      <section className="admin-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <header>
          <div>
            <span className="eyebrow latin">{product ? 'EDIT PRODUCT' : 'NEW PRODUCT'}</span>
            <h2 id="editor-title">{product ? 'ویرایش محصول' : 'افزودن محصول'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onDone} aria-label="بستن فرم">
            <X />
          </button>
        </header>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              <span>نام محصول</span>
              <input name="name" defaultValue={product?.name} required />
            </label>
            <label>
              <span>Slug</span>
              <input
                name="slug"
                defaultValue={product?.slug}
                dir="ltr"
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="turquoise-bangle"
                title="فقط حروف کوچک انگلیسی، عدد و خط تیره"
                required
              />
            </label>
            <label>
              <span>قیمت (تومان)</span>
              <input name="price" type="number" min="0" defaultValue={product?.price} required />
            </label>
            <label>
              <span>تعداد موجودی</span>
              <input
                name="stockQuantity"
                type="number"
                min="0"
                defaultValue={product?.stockQuantity ?? 0}
                required
              />
            </label>
          </div>
          <label>
            <span>توضیحات</span>
            <textarea name="description" rows={4} defaultValue={product?.description} required />
          </label>
          <label>
            <span>نحوه استفاده و نگهداری</span>
            <textarea name="usageText" rows={3} defaultValue={product?.usageText} required />
          </label>
          <label>
            <span>برچسب‌ها (با ویرگول جدا شود)</span>
            <input name="tags" defaultValue={product?.tags.join(', ')} />
          </label>
          <fieldset>
            <legend>دسته‌بندی‌ها</legend>
            <div className="check-grid">
              {categories.map((category) => (
                <label key={category.id} className="check-label">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={(event) =>
                      setSelectedCategories((current) =>
                        event.target.checked
                          ? [...current, category.id]
                          : current.filter((id) => id !== category.id),
                      )
                    }
                  />
                  {category.name}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>مشخصات انعطاف‌پذیر</legend>
            <div className="spec-editor-list">
              {specs.map((spec, index) => (
                <div key={`${spec.key}-${index}`}>
                  <span>{spec.key}: {spec.value}</span>
                  <button type="button" onClick={() => setSpecs((current) => current.filter((_, i) => i !== index))}>
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
            <div className="add-spec-row">
              <input ref={specKeyRef} placeholder="مثلاً جنس" />
              <input ref={specValueRef} placeholder="مثلاً استیل" />
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  const key = specKeyRef.current
                  const value = specValueRef.current
                  if (!key || !value) return
                  setSpecs((current) => addSpec(current, { key: key.value, value: value.value }))
                  key.value = ''
                  value.value = ''
                }}
              >
                <Plus /> افزودن
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>تصاویر محصول</legend>
            <label className="image-upload-box">
              <ImagePlus />
              <span>{uploading ? 'در حال آپلود...' : 'انتخاب چند تصویر'}</span>
              <input type="file" accept="image/*" multiple hidden onChange={(event) => handleImages(event.target.files)} />
            </label>
            <div className="admin-image-list">
              {images.map((image) => (
                <div key={image}>
                  <img src={image} alt="" />
                  <button type="button" onClick={() => setImages((current) => current.filter((item) => item !== image))}>
                    <X />
                  </button>
                </div>
              ))}
            </div>
          </fieldset>
          <div className="check-grid">
            <label className="check-label">
              <input name="inStock" type="checkbox" defaultChecked={product?.inStock ?? true} />
              موجود است
            </label>
            <label className="check-label">
              <input name="featured" type="checkbox" defaultChecked={product?.featured} />
              نمایش در محبوب‌ها
            </label>
          </div>
          <button className="button button-dark" type="submit">
            <Save /> ذخیره محصول
          </button>
        </form>
      </section>
    </div>
  )
}
