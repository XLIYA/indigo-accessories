import { Badge } from '../../components/ui/badge'
import { CardHeader, Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
import { categorySchema } from '../../lib/validation'
import { CustomSelect } from '../../components/CustomSelect'
import { Input, Button } from '../../components/ui/Controls'
import { useState } from 'react'
import type { Category } from '../../lib/types'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../context/useStore'

export function CategoryManager() {
  const [formKey, resetForm] = useState(0)
  const [editing, setEditing] = useState<Category | null>(null)
  const { products, categories, notify, saveCategory, deleteCategory } = useStore()

  const unique = new Map(
    products.filter((p) => p.images[0]).map((p) => [p.images[0], p.name]),
  )
  if (editing?.image) unique.set(editing.image, 'تصویر فعلی')
  const images = Array.from(unique, ([value, label]) => ({ value, label }))
  return (
    <LayoutUI.Region as="section" className="admin-section">
      <CardHeader className="admin-section-heading">
        <LayoutUI.Box>
          <Badge className="eyebrow latin">CATEGORIES</Badge>
          <LayoutUI.Heading as="h2">دسته‌بندی‌ها</LayoutUI.Heading>
        </LayoutUI.Box>
      </CardHeader>
      <LayoutUI.Form
        className="category-create-form"
        key={editing?.id ?? formKey}
        onSubmit={async (event) => {
          event.preventDefault()
          const target = event.currentTarget
          const form = new FormData(target)
          const result = categorySchema.safeParse(Object.fromEntries(form))
          if (!result.success) return notify(result.error.issues[0].message)
          if (
            await saveCategory({
              id: editing?.id ?? crypto.randomUUID(),
              ...result.data,
            })
          ) {
            target.reset()
            resetForm((key) => key + 1)
            setEditing(null)
          }
        }}
      >
        <Input
          name="name"
          maxLength={80}
          defaultValue={editing?.name}
          placeholder="نام دسته"
          aria-label="نام دسته"
          required
        />
        <Input
          name="slug"
          defaultValue={editing?.slug}
          placeholder="bracelets"
          aria-label="شناسه نشانی دسته"
          dir="ltr"
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          title="فقط حروف کوچک انگلیسی، عدد و خط تیره"
          required
        />
        <Input
          name="description"
          defaultValue={editing?.description}
          placeholder="توضیح کوتاه"
          aria-label="توضیح کوتاه"
        />
        <CustomSelect
          name="image"
          hideLabel
          label="تصویر دسته"
          defaultValue={editing?.image || images[0]?.value}
          options={images}
        />
        <Button className="button button-dark">
          <Plus /> {editing ? 'ذخیره' : 'افزودن'}
        </Button>
        {editing && (
          <Button type="button" onClick={() => setEditing(null)}>
            انصراف
          </Button>
        )}
      </LayoutUI.Form>
      <LayoutUI.Box className="category-admin-list">
        {categories.map((category) => (
          <Card as="article" key={category.id}>
            <LayoutUI.Image src={category.image} alt="" />
            <LayoutUI.Box>
              <LayoutUI.Inline as="strong">{category.name}</LayoutUI.Inline>
              <Button
                type="button"
                onClick={() => {
                  setEditing(category)
                  window.scrollTo(0, 0)
                }}
              >
                ویرایش
              </Button>
              <LayoutUI.Text>{category.slug}</LayoutUI.Text>
            </LayoutUI.Box>
            <Button
              type="button"
              aria-label={`حذف ${category.name}`}
              onClick={() => {
                if (window.confirm(`دسته «${category.name}» حذف شود؟`)) {
                  deleteCategory(category.id)
                }
              }}
            >
              <Trash2 />
            </Button>
          </Card>
        ))}
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
