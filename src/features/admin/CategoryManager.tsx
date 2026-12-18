import { Input, SelectField, Button } from '../../components/ui/Controls'
import { useState } from 'react'
import type { Category } from '../../lib/types'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../context/useStore'

export function CategoryManager() {
  const [editing, setEditing] = useState<Category | null>(null)
  const { products, categories, saveCategory, deleteCategory } = useStore()

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div>
          <span className="eyebrow latin">CATEGORIES</span>
          <h2>دسته‌بندی‌ها</h2>
        </div>
      </div>
      <form
        className="category-create-form"
        key={editing?.id ?? 'new'}
        onSubmit={async (event) => {
          event.preventDefault()
          const target = event.currentTarget
          const form = new FormData(target)
          const name = String(form.get('name')).trim()
          if (!name) return
          if (
            await saveCategory({
              id: editing?.id ?? crypto.randomUUID(),
              name,
              slug: String(form.get('slug')).trim(),
              description: String(form.get('description')).trim(),
              image: String(form.get('image')),
            })
          ) {
            target.reset()
            setEditing(null)
          }
        }}
      >
        <Input
          name="name"
          maxLength={80}
          defaultValue={editing?.name}
          placeholder="نام دسته"
          required
        />
        <Input
          name="slug"
          defaultValue={editing?.slug}
          placeholder="bracelets"
          dir="ltr"
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          title="فقط حروف کوچک انگلیسی، عدد و خط تیره"
          required
        />
        <Input
          name="description"
          defaultValue={editing?.description}
          placeholder="توضیح کوتاه"
        />
        <SelectField name="image" aria-label="تصویر دسته" defaultValue={editing?.image}>
          {editing && <option value={editing.image}>تصویر فعلی</option>}
          {products.map((p) => (
            <option key={p.id} value={p.images[0]}>
              {p.name}
            </option>
          ))}
        </SelectField>
        <Button className="button button-dark">
          <Plus /> {editing ? 'ذخیره' : 'افزودن'}
        </Button>
        {editing && (
          <Button type="button" onClick={() => setEditing(null)}>
            انصراف
          </Button>
        )}
      </form>
      <div className="category-admin-list">
        {categories.map((category) => (
          <article key={category.id}>
            <img src={category.image} alt="" />
            <div>
              <strong>{category.name}</strong>
              <Button
                type="button"
                onClick={() => {
                  setEditing(category)
                  window.scrollTo(0, 0)
                }}
              >
                ویرایش
              </Button>
              <span>{category.slug}</span>
            </div>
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
          </article>
        ))}
      </div>
    </section>
  )
}
