export interface ReviewErrors {
  rating?: string
  comment?: string
}

export function validateReview(input: {
  rating: number
  comment: string
}): ReviewErrors {
  const errors: ReviewErrors = {}
  if (input.rating < 1 || input.rating > 5) {
    errors.rating = 'امتیاز را انتخاب کنید'
  }
  if (input.comment.trim().length < 5) {
    errors.comment = 'متن نظر را بنویسید'
  }
  return errors
}
