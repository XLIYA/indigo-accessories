import { Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'

type AuthMode = 'login' | 'register'

export function AuthPage() {
  const { profile, demoMode, signInDemo } = useStore()
  const [mode, setMode] = useState<AuthMode>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  if (profile) return <Navigate to="/profile" replace />

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email'))
    const password = String(form.get('password'))
    const displayName = String(form.get('displayName') ?? '')
    setLoading(true)
    setMessage('')

    if (demoMode || !supabase) {
      signInDemo()
      setLoading(false)
      return
    }

    const result =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { data: { display_name: displayName } },
          })

    setLoading(false)
    if (result.error) {
      setMessage(
        result.error.message.includes('Invalid login')
          ? 'ایمیل یا رمز عبور درست نیست.'
          : result.error.message,
      )
      return
    }
    if (mode === 'register' && !result.data.session) {
      setMessage('لینک تأیید برایت ایمیل شد؛ بعد از تأیید وارد شو.')
    }
  }

  return (
    <div className="auth-page shell">
      <section className="auth-panel">
        <div className="auth-heading">
          <StarIcon size={58} color="pink" rotation={12} />
          <span className="eyebrow latin">WELCOME TO INDIGO</span>
          <h1>{mode === 'login' ? 'دوباره سلام!' : 'به جمع ایندیگو بیا'}</h1>
          <p>
            {mode === 'login'
              ? 'پسندیده‌ها و نظرهایت منتظر تو هستند.'
              : 'برای ذخیره انتخاب‌ها و ثبت تجربه‌ات حساب بساز.'}
          </p>
        </div>
        <div className="auth-tabs" role="tablist" aria-label="نوع ورود">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'is-active' : ''}
            onClick={() => setMode('login')}
          >
            ورود
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'is-active' : ''}
            onClick={() => setMode('register')}
          >
            ساخت حساب
          </button>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>
              <span>نام نمایشی</span>
              <div className="input-with-icon">
                <UserRound />
                <input name="displayName" required placeholder="مثلاً نیلا" />
              </div>
            </label>
          )}
          <label>
            <span>ایمیل</span>
            <div className="input-with-icon">
              <Mail />
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@example.com"
                dir="ltr"
              />
            </div>
          </label>
          <label>
            <span>رمز عبور</span>
            <div className="input-with-icon">
              <LockKeyhole />
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={8}
                required
                placeholder="حداقل ۸ کاراکتر"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          <button type="submit" className="button button-dark" disabled={loading}>
            {loading
              ? 'کمی صبر کن...'
              : mode === 'login'
                ? 'ورود به حساب'
                : 'ساخت حساب من'}
          </button>
          {message && <p className="form-message">{message}</p>}
          {demoMode && (
            <p className="demo-auth-note">
              <Sparkles /> در حالت پیش‌نمایش با هر اطلاعاتی وارد می‌شوی.
            </p>
          )}
        </form>
        <Link to="/" className="text-link auth-back">بازگشت به خانه</Link>
      </section>
    </div>
  )
}
