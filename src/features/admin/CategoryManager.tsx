import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../context/useStore'

export function CategoryManager() {
  const { categories, saveCategory, deleteCategory } = useStore()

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
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          const name = String(form.get('name')).trim()
          if (!name) return
          saveCategory({
            id: crypto.randomUUID(),
            name,
            slug: String(form.get('slug')).trim(),
            description: String(form.get('description')).trim(),
            image: categories[0]?.image ?? '',
          })
          event.currentTarget.reset()
        }}
      >
        <input name="name" placeholder="نام دسته" required />
        <input
          name="slug"
          placeholder="bracelets"
          dir="ltr"
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          title="فقط حروف کوچک انگلیسی، عدد و خط تیره"
          required
        />
        <input name="description" placeholder="توضیح کوتاه" />
        <button className="button button-dark"><Plus /> افزودن</button>
      </form>
      <div className="category-admin-list">
        {categories.map((category) => (
          <article key={category.id}>
            <img src={category.image} alt="" />
            <div>
              <strong>{category.name}</strong>
              <span>{category.slug}</span>
            </div>
            <button
              type="button"
              aria-label={`حذف ${category.name}`}
              onClick={() => {
                if (window.confirm(`دسته «${category.name}» حذف شود؟`)) {
                  deleteCategory(category.id)
                }
              }}
            >
              <Trash2 />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
