import { describe, expect, it } from 'vitest'
import { validateReview } from './review-validation'

describe('validateReview', () => {
  it('requires a rating and meaningful comment', () => {
    expect(validateReview({ rating: 0, comment: '' })).toEqual({
      rating: 'امتیاز را انتخاب کنید',
      comment: 'متن نظر را بنویسید',
    })
  })

  it('accepts a complete review', () => {
    expect(
      validateReview({ rating: 5, comment: 'طراحی و کیفیت خیلی خوب بود.' }),
    ).toEqual({})
  })
})
