import * as LayoutUI from '../../components/ui/layout'
import { Button, Label, Textarea } from '../../components/ui/Controls'
import { useState } from 'react'
import { useStore } from '../../context/useStore'
import type { ReviewType } from '../../lib/types'
import { Star, Sparkle } from 'lucide-react'
import { validateReview, type ReviewErrors } from './review-validation'

interface ReviewFormProps {
  type: ReviewType
  productId?: string
  compact?: boolean
}

export function ReviewForm({ type, productId, compact = false }: ReviewFormProps) {
  const { profile, addReview } = useStore()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<ReviewErrors>({})
  const [sent, setSent] = useState(false)

  const [sending, setSending] = useState(false)
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateReview({ rating, comment })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSending(true)
    const ok = await addReview({ type, productId, rating, comment })
    setSending(false)
    if (!ok) return
    setRating(0)
    setComment('')
    setSent(true)
  }

  if (!profile) {
    return (
      <LayoutUI.Box className="auth-nudge">
        <LayoutUI.Paragraph>برای ثبت نظر، اول وارد حساب خودت شو.</LayoutUI.Paragraph>
        <LayoutUI.Anchor href="/auth" className="text-link">
          ورود یا ساخت حساب
        </LayoutUI.Anchor>
      </LayoutUI.Box>
    )
  }

  return (
    <LayoutUI.Form
      className={`review-form ${compact ? 'is-compact' : ''}`}
      onSubmit={handleSubmit}
    >
      <LayoutUI.Box>
        <LayoutUI.Text className="field-label">امتیاز تو</LayoutUI.Text>
        <LayoutUI.Box className="rating-input" aria-label="انتخاب امتیاز">
          {[1, 2, 3, 4, 5].map((value) => (
            <Button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value.toLocaleString('fa-IR')} ستاره`}
              aria-pressed={rating === value}
            >
              <Star
                aria-hidden="true"
                color={value <= rating ? 'var(--color-pink)' : 'var(--color-periwinkle)'}
                fill={value <= rating ? 'var(--color-pink)' : 'none'}
                size={28}
              />
            </Button>
          ))}
        </LayoutUI.Box>
        {errors.rating && (
          <LayoutUI.Text className="field-error">{errors.rating}</LayoutUI.Text>
        )}
      </LayoutUI.Box>
      <Label>
        <LayoutUI.Text className="field-label">
          {type === 'service' ? 'تجربه‌ات از ایندیگو' : 'نظرت درباره محصول'}
        </LayoutUI.Text>
        <Textarea
          maxLength={1500}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value)
            setSent(false)
          }}
          placeholder="چند کلمه واقعی از تجربه‌ات بنویس..."
          rows={compact ? 3 : 5}
        />
        {errors.comment && (
          <LayoutUI.Text className="field-error">{errors.comment}</LayoutUI.Text>
        )}
      </Label>
      <Button type="submit" disabled={sending} className="button button-dark">
        ثبت نظر
      </Button>
      {sent && (
        <LayoutUI.Paragraph className="success-message">
          نظر تو ثبت شد. ممنون که گفتی{' '}
          <Sparkle size={16} aria-hidden="true" fill="currentColor" />
        </LayoutUI.Paragraph>
      )}
    </LayoutUI.Form>
  )
}
