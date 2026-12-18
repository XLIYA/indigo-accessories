import { Button, Input, Label } from '../../components/ui/Controls'
import { ArrowLeft, Camera, Heart, LogOut, Settings, Shield } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { getBrowserGreeting } from '../../lib/greeting'
import { supabase } from '../../lib/supabase'

const avatarOptions = [
  { value: '✦', color: 'pink' },
  { value: '☾', color: 'periwinkle' },
  { value: '♡', color: 'lime' },
  { value: '✿', color: 'ink' },
] as const

export function ProfilePage() {
  const { profile, likedProductIds, updateProfile, notify, signOut } = useStore()
  const fileInput = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)

  if (!profile) {
    return (
      <div className="profile-empty shell">
        <StarIcon size={90} color="pink" />
        <h1>فضای شخصی تو در ایندیگو</h1>
        <p>برای مدیریت پروفایل و ذخیره دائمی انتخاب‌ها، وارد حساب شو.</p>
        <Link to="/auth" className="button button-dark">
          ورود یا ساخت حساب
        </Link>
      </div>
    )
  }

  const currentProfile = profile
  async function uploadAvatar(file?: File) {
    if (!file) return
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 3145728
    )
      return notify('تصویر باید JPG، PNG یا WebP و حداکثر ۳ مگابایت باشد.')
    setUploading(true)
    if (!supabase) {
      const reader = new FileReader()
      reader.onload = () => void updateProfile({ avatarUrl: String(reader.result) })
      reader.readAsDataURL(file)
      setUploading(false)
      return
    }
    const path = `${currentProfile.id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`
    const { error } = await supabase.storage.from('avatars').upload(path, file)
    if (!error) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      await updateProfile({ avatarUrl: data.publicUrl })
    } else notify('تصویر بارگذاری نشد. فایل باید حداکثر ۳ مگابایت باشد.')
    setUploading(false)
  }

  async function handleSignOut() {
    signOut()
  }

  return (
    <div className="profile-page shell">
      <section className="profile-hero">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={`آواتار ${profile.displayName}`} />
            ) : (
              <span>{profile.displayName.slice(0, 1)}</span>
            )}
          </div>
          <Button
            type="button"
            className="avatar-upload"
            onClick={() => fileInput.current?.click()}
            aria-label="تغییر تصویر پروفایل"
          >
            <Camera />
          </Button>
          <Input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(event) => uploadAvatar(event.target.files?.[0])}
          />
          <StarIcon className="avatar-star" size={56} color="periwinkle" />
        </div>
        <div className="profile-copy">
          <span className="eyebrow latin">YOUR INDIGO SPACE</span>
          <h1>{getBrowserGreeting(profile.displayName)}</h1>
          <p>{profile.email}</p>
          <div className="avatar-options" aria-label="انتخاب آواتار آماده">
            {avatarOptions.map((option) => (
              <Button
                type="button"
                key={option.value}
                className={`avatar-option avatar-${option.color}`}
                onClick={() =>
                  updateProfile({
                    avatarUrl: '',
                    displayName: `${option.value} ${profile.displayName.replace(/^[✦☾♡✿]\s*/, '')}`,
                  })
                }
              >
                {option.value}
              </Button>
            ))}
          </div>
          <div className="profile-actions">
            <Link className="button button-dark" to="/orders">
              سفارش‌های من
            </Link>
            <Button
              type="button"
              className="button button-ghost"
              onClick={() => setEditing((value) => !value)}
            >
              <Settings /> ویرایش پروفایل
            </Button>
            <Button type="button" className="button button-text" onClick={handleSignOut}>
              <LogOut /> خروج
            </Button>
          </div>
          {uploading && <span className="form-message">در حال آپلود تصویر...</span>}
        </div>
        {profile.role === 'admin' && (
          <Link to="/admin" className="admin-shortcut">
            <Shield /> ورود به پنل مدیریت
          </Link>
        )}
      </section>

      {editing && (
        <form
          className="inline-profile-form"
          onSubmit={async (event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            if (
              !(await updateProfile({
                displayName: String(form.get('displayName')).trim(),
              }))
            )
              return
            setEditing(false)
          }}
        >
          <Label>
            نام نمایشی
            <Input
              name="displayName"
              maxLength={80}
              defaultValue={profile.displayName}
              required
            />
          </Label>
          <Button className="button button-dark">ذخیره تغییرات</Button>
        </form>
      )}

      <section className="profile-favorites-summary">
        <div className="profile-favorites-icon">
          <Heart fill="currentColor" aria-hidden="true" />
        </div>
        <div>
          <span className="eyebrow latin">SAVED FOR YOU</span>
          <h2>پسندیده‌های تو</h2>
          <p>
            {likedProductIds.length > 0
              ? `${likedProductIds.length.toLocaleString('fa-IR')} محصول را برای بعد نگه داشتی.`
              : 'هنوز محصولی را برای بعد نگه نداشتی.'}
          </p>
        </div>
        <Link to="/favorites" className="button button-dark">
          مشاهده پسندیده‌ها <ArrowLeft />
        </Link>
      </section>
    </div>
  )
}
