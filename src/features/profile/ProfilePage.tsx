import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { avatarFile, profileSchema } from '../../lib/validation'
import { Button, Input, Label } from '../../components/ui/Controls'
import { ArrowLeft, Camera, Heart, LogOut, Settings, Shield } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from '../../components/ui/StarIcon'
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
      <LayoutUI.Box className="profile-empty shell">
        <StarIcon size={90} color="pink" />
        <LayoutUI.Heading as="h1">فضای شخصی تو در ایندیگو</LayoutUI.Heading>
        <LayoutUI.Paragraph>
          برای مدیریت پروفایل و ذخیره دائمی انتخاب‌ها، وارد حساب شو.
        </LayoutUI.Paragraph>
        <Link to="/auth" className="button button-dark">
          ورود یا ساخت حساب
        </Link>
      </LayoutUI.Box>
    )
  }

  const currentProfile = profile
  async function uploadAvatar(file?: File) {
    if (!file) return
    if (!avatarFile.safeParse(file).success)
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
    <LayoutUI.Box className="profile-page shell">
      <LayoutUI.Region as="section" className="profile-hero">
        <LayoutUI.Box className="profile-avatar-wrap">
          <LayoutUI.Box className="profile-avatar">
            {profile.avatarUrl ? (
              <LayoutUI.Image
                src={profile.avatarUrl}
                alt={`آواتار ${profile.displayName}`}
              />
            ) : (
              <LayoutUI.Text>{profile.displayName.slice(0, 1)}</LayoutUI.Text>
            )}
          </LayoutUI.Box>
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
        </LayoutUI.Box>
        <LayoutUI.Box className="profile-copy">
          <Badge className="eyebrow latin">YOUR INDIGO SPACE</Badge>
          <LayoutUI.Heading as="h1">
            {getBrowserGreeting(profile.displayName)}
          </LayoutUI.Heading>
          <LayoutUI.Paragraph>{profile.email}</LayoutUI.Paragraph>
          <LayoutUI.Box className="avatar-options" aria-label="انتخاب آواتار آماده">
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
          </LayoutUI.Box>
          <LayoutUI.Box className="profile-actions">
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
          </LayoutUI.Box>
          {uploading && (
            <LayoutUI.Text className="form-message">در حال آپلود تصویر...</LayoutUI.Text>
          )}
        </LayoutUI.Box>
        {profile.role === 'admin' && (
          <Link to="/admin" className="admin-shortcut">
            <Shield /> ورود به پنل مدیریت
          </Link>
        )}
      </LayoutUI.Region>

      {editing && (
        <LayoutUI.Form
          className="inline-profile-form"
          onSubmit={async (event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            const parsed = profileSchema.safeParse(Object.fromEntries(form))
            if (!parsed.success) return notify(parsed.error.issues[0].message)
            if (await updateProfile(parsed.data)) setEditing(false)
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
        </LayoutUI.Form>
      )}

      <LayoutUI.Region as="section" className="profile-favorites-summary">
        <LayoutUI.Box className="profile-favorites-icon">
          <Heart fill="currentColor" aria-hidden="true" />
        </LayoutUI.Box>
        <LayoutUI.Box>
          <Badge className="eyebrow latin">SAVED FOR YOU</Badge>
          <LayoutUI.Heading as="h2">پسندیده‌های تو</LayoutUI.Heading>
          <LayoutUI.Paragraph>
            {likedProductIds.length > 0
              ? `${likedProductIds.length.toLocaleString('fa-IR')} محصول را برای بعد نگه داشتی.`
              : 'هنوز محصولی را برای بعد نگه نداشتی.'}
          </LayoutUI.Paragraph>
        </LayoutUI.Box>
        <Link to="/favorites" className="button button-dark">
          مشاهده پسندیده‌ها <ArrowLeft />
        </Link>
      </LayoutUI.Region>
    </LayoutUI.Box>
  )
}
