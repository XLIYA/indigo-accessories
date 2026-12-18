import { Button, Label, Input, Textarea } from '../../components/ui/Controls'
import { Popover } from 'radix-ui'
import { HexColorPicker } from 'react-colorful'
import { ImagePlus, Plus, Save, Trash2, X } from 'lucide-react'
import { useRef, useEffect, useState } from 'react'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'
import type { Product, ProductSpec } from '../../lib/types'
import { addSpec } from './admin-utils'

interface ProductEditorProps {
  product?: Product
  onDone: () => void
}

export function ProductEditor({ product, onDone }: ProductEditorProps) {
  const { categories, saveProduct, notice, dismissNotice } = useStore()
  const [saving, setSaving] = useState(false),
    [error, setError] = useState('')
  const [variants, setVariants] = useState(product?.variants ?? [])
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])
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
    setError('')
    setUploading(true)
    const urls: string[] = []
    for (const file of Array.from(files)) {
      if (
        !['image/png', 'image/webp', 'image/jpeg'].includes(file.type) ||
        file.size > 6291456
      ) {
        setError('فقط JPG، PNG یا WebP تا ۶ مگابایت قابل بارگذاری است.')
        continue
      }
      if (!supabase) {
        urls.push(
          await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onerror = () => {
              setError('فایل خوانده نشد.')
              resolve('')
            }
            reader.onload = () => resolve(String(reader.result))
            reader.readAsDataURL(file)
          }),
        )
        continue
      }
      const path = `products/${crypto.randomUUID()}.${file.type.split('/')[1]}`
      const { error } = await supabase.storage.from('products').upload(path, file)
      if (error) setError('تصویر بارگذاری نشد. دوباره تلاش کن.')
      if (!error) {
        urls.push(supabase.storage.from('products').getPublicUrl(path).data.publicUrl)
      }
    }
    setImages((current) => [...current, ...urls.filter(Boolean)])
    setUploading(false)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name'))
    const slug = String(form.get('slug')).trim()
    if (!images.length || !selectedCategories.length || !name.trim()) {
      setError('نام، دسته و دست‌کم یک تصویر لازم است.')
      return
    }
    if (
      new Set(variants.map((v) => v.name.trim())).size !== variants.length ||
      variants.some((v) => !v.name.trim())
    ) {
      setError('نام رنگ‌ها باید مشخص و متفاوت باشد.')
      return
    }
    setSaving(true)
    setError('')
    dismissNotice()
    const ok = await saveProduct({
      variants: variants.map((v) => ({ ...v, name: v.name.trim() })),
      id: product?.id,
      name,
      slug,
      price: Number(form.get('price')),
      description: String(form.get('description')),
      usageText: String(form.get('usageText')),
      images,
      categories: categories.filter((category) => selectedCategories.includes(category.id)),
      tags: String(form.get('tags'))
        .split(/[,،]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      specs,
      inStock: form.get('inStock') === 'on',
      stockQuantity: variants.length
        ? variants.reduce((a, v) => a + v.quantity, 0)
        : Number(form.get('stockQuantity')),
      featured: form.get('featured') === 'on',
    })
    setSaving(false)
    if (ok) onDone()
  }

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        if (!saving && !uploading) onDone()
      }}
      className="product-dialog"
    >
      <section className="admin-editor" aria-labelledby="editor-title">
        <header>
          <div>
            <span className="eyebrow latin">
              {product ? 'EDIT PRODUCT' : 'NEW PRODUCT'}
            </span>
            <h2 id="editor-title">{product ? 'ویرایش محصول' : 'افزودن محصول'}</h2>
          </div>
          <Button
            type="button"
            className="icon-button"
            disabled={saving || uploading}
            onClick={onDone}
            aria-label="بستن فرم"
          >
            <X />
          </Button>
        </header>
        <form className="admin-form" autoComplete="off" onSubmit={handleSubmit}>
          <div className="form-grid">
            <Label>
              <span>نام محصول</span>
              <Input name="name" maxLength={160} defaultValue={product?.name} required />
            </Label>
            <Label>
              <span>شناسه نشانی محصول</span>
              <Input
                name="slug"
                defaultValue={product?.slug}
                dir="ltr"
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="turquoise-bangle"
                title="فقط حروف کوچک انگلیسی، عدد و خط تیره"
                required
              />
            </Label>
            <Label>
              <span>قیمت (تومان)</span>
              <Input
                name="price"
                type="number"
                min="0"
                defaultValue={product?.price}
                required
              />
            </Label>
            <Label>
              <span>تعداد موجودی</span>
              <Input
                name="stockQuantity"
                disabled={!!variants.length}
                key={variants.length ? 'colors' : 'single'}
                type="number"
                min="0"
                defaultValue={variants.length ? undefined : (product?.stockQuantity ?? 0)}
                value={
                  variants.length ? variants.reduce((a, v) => a + v.quantity, 0) : undefined
                }
                required
              />
            </Label>
          </div>
          <fieldset>
            <legend>موجودی به تفکیک رنگ</legend>
            {variants.map((v, i) => (
              <div className="color-row" key={i}>
                <Popover.Root>
                  <Popover.Trigger
                    type="button"
                    aria-label="انتخاب رنگ"
                    className="round-tool"
                    style={{ background: v.hex }}
                  />
                  <Popover.Portal>
                    <Popover.Content className="color-pop" sideOffset={8}>
                      <HexColorPicker
                        color={v.hex}
                        onChange={(hex) =>
                          setVariants(variants.map((c, j) => (i === j ? { ...c, hex } : c)))
                        }
                      />
                      <b dir="ltr">{v.hex}</b>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
                <Input
                  placeholder="نام رنگ"
                  required
                  value={v.name}
                  onChange={(e) =>
                    setVariants(
                      variants.map((c, j) =>
                        i === j ? { ...c, name: e.target.value } : c,
                      ),
                    )
                  }
                />
                <Input
                  type="number"
                  aria-label="تعداد رنگ"
                  min="0"
                  required
                  value={v.quantity}
                  onChange={(e) =>
                    setVariants(
                      variants.map((c, j) =>
                        i === j ? { ...c, quantity: Number(e.target.value) } : c,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  aria-label="حذف رنگ"
                  onClick={() => setVariants(variants.filter((_, j) => i !== j))}
                >
                  <X />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              className="button button-ghost"
              onClick={() =>
                setVariants([...variants, { name: '', quantity: 0, hex: '#e85aa7' }])
              }
            >
              افزودن رنگ
            </Button>{' '}
            {variants.length > 0 &&
              'جمع موجودی ' +
                variants.reduce((n, v) => n + v.quantity, 0).toLocaleString('fa-IR')}
          </fieldset>
          <Label>
            <span>توضیحات</span>
            <Textarea
              name="description"
              rows={4}
              defaultValue={product?.description}
              required
            />
          </Label>
          <Label>
            <span>نحوه استفاده و نگهداری</span>
            <Textarea
              name="usageText"
              rows={3}
              defaultValue={product?.usageText}
              required
            />
          </Label>
          <Label>
            <span>برچسب‌ها (با ویرگول جدا شود)</span>
            <Input name="tags" defaultValue={product?.tags.join(', ')} />
          </Label>
          <fieldset>
            <legend>دسته‌بندی‌ها</legend>
            <div className="check-grid">
              {categories.map((category) => (
                <Label key={category.id} className="check-label">
                  <Input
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
                </Label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>مشخصات انعطاف‌پذیر</legend>
            <div className="spec-editor-list">
              {specs.map((spec, index) => (
                <div key={`${spec.key}-${index}`}>
                  <span>
                    {spec.key}: {spec.value}
                  </span>
                  <Button
                    type="button"
                    aria-label="حذف مشخصه"
                    onClick={() =>
                      setSpecs((current) => current.filter((_, i) => i !== index))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
            <div className="add-spec-row">
              <Input ref={specKeyRef} placeholder="مثلاً جنس" />
              <Input ref={specValueRef} placeholder="مثلاً استیل" />
              <Button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  const key = specKeyRef.current
                  const value = specValueRef.current
                  if (!key || !value) return
                  setSpecs((current) =>
                    addSpec(current, { key: key.value, value: value.value }),
                  )
                  key.value = ''
                  value.value = ''
                }}
              >
                <Plus /> افزودن
              </Button>
            </div>
          </fieldset>
          <fieldset>
            <legend>تصاویر محصول</legend>
            <Label className="image-upload-box">
              <ImagePlus />
              <span>{uploading ? 'در حال آپلود...' : 'انتخاب چند تصویر'}</span>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(event) => handleImages(event.target.files)}
              />
            </Label>
            <div className="admin-image-list">
              {images.map((image) => (
                <div key={image}>
                  <img src={image} alt="" />
                  <Button
                    type="button"
                    aria-label="حذف تصویر"
                    onClick={() =>
                      setImages((current) => current.filter((item) => item !== image))
                    }
                  >
                    <X />
                  </Button>
                </div>
              ))}
            </div>
          </fieldset>
          <div className="check-grid">
            <Label className="check-label">
              <Input
                name="inStock"
                type="checkbox"
                defaultChecked={product?.inStock ?? true}
              />
              موجود است
            </Label>
            <Label className="check-label">
              <Input name="featured" type="checkbox" defaultChecked={product?.featured} />
              نمایش در محبوب‌ها
            </Label>
          </div>
          {(error || notice?.type === 'error') && (
            <p role="alert">{error || notice?.message}</p>
          )}
          <Button
            className="button button-dark"
            type="submit"
            disabled={saving || uploading}
          >
            <Save /> ذخیره محصول
          </Button>
        </form>
      </section>
    </dialog>
  )
}
