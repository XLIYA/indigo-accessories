import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { loginSchema, signupSchema } from '../../lib/validation'
import { Button, Label, Input } from '../../components/ui/Controls'
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { BrandSparkle } from '../../components/ui/BrandSparkle'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'

type AuthMode = 'login' | 'register'

export function AuthPage() {
  const { profile, demoMode, signInDemo } = useStore()
  const [mode, setMode] = useState<AuthMode>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const next = new URLSearchParams(location.search).get('next')
  if (profile)
    return (
      <Navigate
        to={
          next === 'cart'
            ? '/checkout'
            : next === 'admin' && profile.role === 'admin'
              ? '/admin'
              : '/profile'
        }
        replace
      />
    )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = (mode === 'login' ? loginSchema : signupSchema).safeParse(
      Object.fromEntries(form),
    )
    if (!parsed.success) return setMessage(parsed.error.issues[0].message)
    const { email, password, displayName } = parsed.data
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
          : 'ورود یا ثبت‌نام انجام نشد. ایمیل و اتصال را بررسی کن.',
      )
      return
    }
    if (mode === 'register' && !result.data.session) {
      setMessage('لینک تأیید رو به ایمیلت فرستادیم. بعد از تأیید وارد شو.')
    }
  }

  return (
    <LayoutUI.Box className="auth-page shell">
      <LayoutUI.Region as="section" className="auth-panel">
        <LayoutUI.Box className="auth-heading">
          <BrandSparkle size={58} color="pink" rotation={12} />
          <Badge className="eyebrow latin">WELCOME TO INDIGO</Badge>
          <LayoutUI.Heading as="h1">
            {mode === 'login' ? 'دوباره سلام!' : 'به جمع ایندیگو بیا'}
          </LayoutUI.Heading>
          <LayoutUI.Paragraph>
            {mode === 'login'
              ? 'پسندیده‌ها و نظرهایت منتظر تو هستند.'
              : 'برای ذخیره انتخاب‌ها و ثبت تجربه‌ات حساب بساز.'}
          </LayoutUI.Paragraph>
        </LayoutUI.Box>
        {demoMode ? (
          <Button className="button button-dark" onClick={signInDemo}>
            ورود به پیش‌نمایش مدیریت
          </Button>
        ) : (
          <>
            <LayoutUI.Box className="auth-tabs" role="tablist" aria-label="نوع ورود">
              <Button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'is-active' : ''}
                onClick={() => setMode('login')}
              >
                ورود
              </Button>
              <Button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={mode === 'register' ? 'is-active' : ''}
                onClick={() => setMode('register')}
              >
                ساخت حساب
              </Button>
            </LayoutUI.Box>
            <LayoutUI.Form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <Label>
                  <LayoutUI.Text>نام نمایشی</LayoutUI.Text>
                  <LayoutUI.Box className="input-with-icon">
                    <UserRound />
                    <Input
                      maxLength={80}
                      name="displayName"
                      required
                      placeholder="مثلاً نیلا"
                    />
                  </LayoutUI.Box>
                </Label>
              )}
              <Label>
                <LayoutUI.Text>ایمیل</LayoutUI.Text>
                <LayoutUI.Box className="input-with-icon">
                  <Mail />
                  <Input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@example.com"
                    dir="ltr"
                  />
                </LayoutUI.Box>
              </Label>
              <Label>
                <LayoutUI.Text>رمز عبور</LayoutUI.Text>
                <LayoutUI.Box className="input-with-icon">
                  <LockKeyhole />
                  <Input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={8}
                    required
                    placeholder="حداقل ۸ کاراکتر"
                  />
                  <Button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </LayoutUI.Box>
              </Label>
              <Button type="submit" className="button button-dark" disabled={loading}>
                {loading
                  ? 'کمی صبر کن...'
                  : mode === 'login'
                    ? 'ورود به حساب'
                    : 'ساخت حساب من'}
              </Button>
              {message && (
                <LayoutUI.Paragraph className="form-message">{message}</LayoutUI.Paragraph>
              )}
            </LayoutUI.Form>
          </>
        )}
        <Link to="/" className="text-link auth-back">
          بازگشت به خانه
        </Link>
      </LayoutUI.Region>
    </LayoutUI.Box>
  )
}
