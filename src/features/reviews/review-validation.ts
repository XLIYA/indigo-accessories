import { z } from 'zod'
export interface ReviewErrors {
  rating?: string
  comment?: string
}
const reviewSchema = z.object({
  rating: z
    .int('امتیاز را انتخاب کنید')
    .min(1, 'امتیاز را انتخاب کنید')
    .max(5, 'امتیاز را انتخاب کنید'),
  comment: z
    .string()
    .trim()
    .min(5, 'متن نظر را بنویسید')
    .max(1500, 'متن نظر حداکثر ۱۵۰۰ حرف است.'),
})
export function validateReview(input: z.input<typeof reviewSchema>): ReviewErrors {
  const result = reviewSchema.safeParse(input)
  if (result.success) return {}
  const errors: ReviewErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (key === 'rating' || key === 'comment') errors[key] = issue.message
  }
  return errors
}
