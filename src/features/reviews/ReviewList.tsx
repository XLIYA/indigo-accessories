import { Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
import { StarIcon } from '../../components/ui/StarIcon'
import { formatDate } from '../../lib/format'
import type { Review } from '../../lib/types'

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <LayoutUI.Paragraph className="empty-state">
        هنوز نظری ثبت نشده؛ اولین نفر باش.
      </LayoutUI.Paragraph>
    )
  }

  return (
    <LayoutUI.Box className="review-list">
      {reviews.map((review) => (
        <Card as="article" className="review-card" key={review.id}>
          <LayoutUI.Box className="review-author">
            <LayoutUI.Text className="review-avatar">
              {/^https?:/.test(review.reviewerAvatar) ? (
                <LayoutUI.Image src={review.reviewerAvatar} alt="" />
              ) : (
                review.reviewerAvatar || review.reviewerName[0]
              )}
            </LayoutUI.Text>
            <LayoutUI.Box>
              <LayoutUI.Inline as="strong">{review.reviewerName}</LayoutUI.Inline>
              <LayoutUI.Timestamp dateTime={review.createdAt}>
                {formatDate(review.createdAt)}
              </LayoutUI.Timestamp>
            </LayoutUI.Box>
          </LayoutUI.Box>
          <LayoutUI.Box className="review-stars" aria-label={`${review.rating} از ۵`}>
            {Array.from({ length: 5 }, (_, index) => (
              <StarIcon
                key={`${review.id}-${index}`}
                color={index < review.rating ? 'pink' : 'periwinkle'}
                size={18}
                rotation={index * 9}
              />
            ))}
          </LayoutUI.Box>
          <LayoutUI.Paragraph>{review.comment}</LayoutUI.Paragraph>
        </Card>
      ))}
    </LayoutUI.Box>
  )
}
