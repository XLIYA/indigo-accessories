import { FieldGroup, FieldSet, FieldLegend } from '../../components/ui/field'
import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { quantitySchema, productSchema, productFile } from '../../lib/validation'
import { Checkbox } from '../../components/ui/checkbox'
import { Dialog, DialogContent, DialogTitle } from '../../components/ui/dialog'
import { Button, Label, Input, Textarea } from '../../components/ui/Controls'
import { Popover, PopoverTrigger, PopoverContent } from '../../components/ui/popover'
import { HexColorPicker } from 'react-colorful'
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
  const { categories, saveProduct, notice, dismissNotice } = useStore()
  const [saving, setSaving] = useState(false),
    [error, setError] = useState('')
  const [variants, setVariants] = useState(
    product?.variants?.map((v) => ({ ...v, quantity: String(v.quantity) })) ?? [],
  )
  const total = variants.reduce(
    (sum, v) => sum + (quantitySchema.safeParse(v.quantity).data ?? 0),
    0,
  )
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
      if (!productFile.safeParse(file).success) {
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
    const result = productSchema.safeParse({
      ...Object.fromEntries(form),
      images,
      variants,
      selectedCategories,
      stockQuantity: variants.length ? '0' : form.get('stockQuantity'),
    })
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    const { selectedCategories: ids, ...data } = result.data
    setSaving(true)
    setError('')
    dismissNotice()
    const ok = await saveProduct({
      ...data,
      id: product?.id,
      specs,
      categories: categories.filter((category) => ids.includes(category.id)),
    })
    setSaving(false)
    if (ok) onDone()
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving && !uploading) onDone()
      }}
    >
      <DialogContent
        className="product-dialog"
        dir="rtl"
        aria-describedby={undefined}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <LayoutUI.Region
          as="section"
          className="admin-editor"
          aria-labelledby="editor-title"
        >
          <LayoutUI.Region as="header">
            <LayoutUI.Box>
              <Badge className="eyebrow latin">
                {product ? 'EDIT PRODUCT' : 'NEW PRODUCT'}
              </Badge>
              <DialogTitle asChild>
                <LayoutUI.Heading as="h2" id="editor-title">
                  {product ? 'ویرایش محصول' : 'افزودن محصول'}
                </LayoutUI.Heading>
              </DialogTitle>
            </LayoutUI.Box>
            <Button
              type="button"
              className="icon-button"
              disabled={saving || uploading}
              onClick={onDone}
              aria-label="بستن فرم"
            >
              <X />
            </Button>
          </LayoutUI.Region>
          <LayoutUI.Form className="admin-form" autoComplete="off" onSubmit={handleSubmit}>
            <FieldGroup className="form-grid">
              <Label>
                <LayoutUI.Text>نام محصول</LayoutUI.Text>
                <Input name="name" maxLength={160} defaultValue={product?.name} required />
              </Label>
              <Label>
                <LayoutUI.Text>شناسه نشانی محصول</LayoutUI.Text>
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
                <LayoutUI.Text>قیمت (تومان)</LayoutUI.Text>
                <Input
                  name="price"
                  inputMode="numeric"
                  defaultValue={product?.price}
                  required
                />
              </Label>
              <Label>
                <LayoutUI.Text>تعداد موجودی</LayoutUI.Text>
                <Input
                  name="stockQuantity"
                  disabled={!!variants.length}
                  key={variants.length ? 'colors' : 'single'}
                  inputMode="numeric"
                  defaultValue={variants.length ? undefined : (product?.stockQuantity ?? 0)}
                  value={variants.length ? total : undefined}
                  required
                />
              </Label>
            </FieldGroup>
            <FieldSet>
              <FieldLegend>موجودی به تفکیک رنگ</FieldLegend>
              {variants.map((v, i) => (
                <LayoutUI.Box className="color-row" key={i}>
                  <Popover>
                    <PopoverTrigger
                      type="button"
                      aria-label="انتخاب رنگ"
                      className="round-tool"
                      style={{ background: v.hex }}
                    />

                    <PopoverContent className="color-pop" sideOffset={8}>
                      <HexColorPicker
                        color={v.hex}
                        onChange={(hex) =>
                          setVariants(variants.map((c, j) => (i === j ? { ...c, hex } : c)))
                        }
                      />
                      <LayoutUI.Inline as="b" dir="ltr">
                        {v.hex}
                      </LayoutUI.Inline>
                    </PopoverContent>
                  </Popover>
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
                    inputMode="numeric"
                    aria-label="تعداد رنگ"
                    required
                    value={v.quantity}
                    onChange={(e) =>
                      setVariants(
                        variants.map((c, j) =>
                          i === j ? { ...c, quantity: e.target.value } : c,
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
                </LayoutUI.Box>
              ))}
              <Button
                type="button"
                className="button button-ghost"
                onClick={() =>
                  setVariants([...variants, { name: '', quantity: '0', hex: '#e85aa7' }])
                }
              >
                افزودن رنگ
              </Button>{' '}
              {variants.length > 0 && 'جمع موجودی ' + total.toLocaleString('fa-IR')}
            </FieldSet>
            <Label>
              <LayoutUI.Text>توضیحات</LayoutUI.Text>
              <Textarea
                name="description"
                rows={4}
                defaultValue={product?.description}
                required
              />
            </Label>
            <Label>
              <LayoutUI.Text>نحوه استفاده و نگهداری</LayoutUI.Text>
              <Textarea
                name="usageText"
                rows={3}
                defaultValue={product?.usageText}
                required
              />
            </Label>
            <Label>
              <LayoutUI.Text>برچسب‌ها (با ویرگول جدا شود)</LayoutUI.Text>
              <Input name="tags" defaultValue={product?.tags.join(', ')} />
            </Label>
            <FieldSet>
              <FieldLegend>دسته‌بندی‌ها</FieldLegend>
              <FieldGroup className="check-grid">
                {categories.map((category) => (
                  <Label key={category.id} className="check-label">
                    <Checkbox
                      checked={selectedCategories.includes(category.id)}
                      onCheckedChange={(checked) =>
                        setSelectedCategories((current) =>
                          checked === true
                            ? [...current, category.id]
                            : current.filter((id) => id !== category.id),
                        )
                      }
                    />
                    {category.name}
                  </Label>
                ))}
              </FieldGroup>
            </FieldSet>
            <FieldSet>
              <FieldLegend>مشخصات انعطاف‌پذیر</FieldLegend>
              <LayoutUI.Box className="spec-editor-list">
                {specs.map((spec, index) => (
                  <LayoutUI.Box key={`${spec.key}-${index}`}>
                    <LayoutUI.Text>
                      {spec.key}: {spec.value}
                    </LayoutUI.Text>
                    <Button
                      type="button"
                      aria-label="حذف مشخصه"
                      onClick={() =>
                        setSpecs((current) => current.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 />
                    </Button>
                  </LayoutUI.Box>
                ))}
              </LayoutUI.Box>
              <LayoutUI.Box className="add-spec-row">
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
              </LayoutUI.Box>
            </FieldSet>
            <FieldSet>
              <FieldLegend>تصاویر محصول</FieldLegend>
              <Label className="image-upload-box">
                <ImagePlus />
                <LayoutUI.Text>
                  {uploading ? 'در حال آپلود...' : 'انتخاب چند تصویر'}
                </LayoutUI.Text>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={(event) => handleImages(event.target.files)}
                />
              </Label>
              <LayoutUI.Box className="admin-image-list">
                {images.map((image) => (
                  <LayoutUI.Box key={image}>
                    <LayoutUI.Image src={image} alt="" />
                    <Button
                      type="button"
                      aria-label="حذف تصویر"
                      onClick={() =>
                        setImages((current) => current.filter((item) => item !== image))
                      }
                    >
                      <X />
                    </Button>
                  </LayoutUI.Box>
                ))}
              </LayoutUI.Box>
            </FieldSet>
            <FieldGroup className="check-grid">
              <Label className="check-label">
                <Checkbox name="inStock" defaultChecked={product?.inStock ?? true} />
                موجود است
              </Label>
              <Label className="check-label">
                <Checkbox name="featured" defaultChecked={product?.featured} />
                نمایش در محبوب‌ها
              </Label>
            </FieldGroup>
            {(error || notice?.type === 'error') && (
              <LayoutUI.Paragraph role="alert">
                {error || notice?.message}
              </LayoutUI.Paragraph>
            )}
            <Button
              className="button button-dark"
              type="submit"
              disabled={saving || uploading}
            >
              <Save /> ذخیره محصول
            </Button>
          </LayoutUI.Form>
        </LayoutUI.Region>
      </DialogContent>
    </Dialog>
  )
}
