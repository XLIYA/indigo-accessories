import { StarIcon } from '../../components/StarIcon'
import { formatDate } from '../../lib/format'
import type { Review } from '../../lib/types'

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <p className="empty-state">هنوز نظری ثبت نشده؛ اولین نفر باش.</p>
  }

  return (
    <div className="review-list">
      {reviews.map((review) => (
        <article className="review-card" key={review.id}>
          <div className="review-author">
            <span className="review-avatar">
              {/^https?:/.test(review.reviewerAvatar) ? (
                <img src={review.reviewerAvatar} alt="" />
              ) : (
                review.reviewerAvatar || review.reviewerName[0]
              )}
            </span>
            <div>
              <strong>{review.reviewerName}</strong>
              <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
            </div>
          </div>
          <div className="review-stars" aria-label={`${review.rating} از ۵`}>
            {Array.from({ length: 5 }, (_, index) => (
              <StarIcon
                key={`${review.id}-${index}`}
                color={index < review.rating ? 'pink' : 'periwinkle'}
                size={18}
                rotation={index * 9}
              />
            ))}
          </div>
          <p>{review.comment}</p>
        </article>
      ))}
    </div>
  )
}
