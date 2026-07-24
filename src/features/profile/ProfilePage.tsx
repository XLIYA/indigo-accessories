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
  const {
    profile,
    likedProductIds,
    updateProfile,
    signOut,
  } = useStore()
  const fileInput = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)

  if (!profile) {
    return (
      <div className="profile-empty shell">
        <StarIcon size={90} color="pink" />
        <h1>فضای شخصی تو در ایندیگو</h1>
        <p>برای مدیریت پروفایل و ذخیره دائمی انتخاب‌ها، وارد حساب شو.</p>
        <Link to="/auth" className="button button-dark">ورود یا ساخت حساب</Link>
      </div>
    )
  }

  const currentProfile = profile
  async function uploadAvatar(file?: File) {
    if (!file) return
    setUploading(true)
    if (!supabase) {
      updateProfile({ avatarUrl: URL.createObjectURL(file) })
      setUploading(false)
      return
    }
    const path = `${currentProfile.id}/${crypto.randomUUID()}-${file.name}`
    const { error } = await supabase.storage.from('avatars').upload(path, file)
    if (!error) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      updateProfile({ avatarUrl: data.publicUrl })
      await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', currentProfile.id)
    }
    setUploading(false)
  }

  async function handleSignOut() {
    if (supabase) await supabase.auth.signOut()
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
          <button
            type="button"
            className="avatar-upload"
            onClick={() => fileInput.current?.click()}
            aria-label="تغییر تصویر پروفایل"
          >
            <Camera />
          </button>
          <input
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
              <button
                type="button"
                key={option.value}
                className={`avatar-option avatar-${option.color}`}
                onClick={() => updateProfile({ avatarUrl: '', displayName: `${option.value} ${profile.displayName.replace(/^[✦☾♡✿]\s*/, '')}` })}
              >
                {option.value}
              </button>
            ))}
          </div>
          <div className="profile-actions">
            <button type="button" className="button button-ghost" onClick={() => setEditing((value) => !value)}>
              <Settings /> ویرایش پروفایل
            </button>
            <button type="button" className="button button-text" onClick={handleSignOut}>
              <LogOut /> خروج
            </button>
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
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            updateProfile({ displayName: String(form.get('displayName')) })
            setEditing(false)
          }}
        >
          <label>
            نام نمایشی
            <input name="displayName" defaultValue={profile.displayName} required />
          </label>
          <button className="button button-dark">ذخیره تغییرات</button>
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
