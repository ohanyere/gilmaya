export const localPhotoReview = process.env.NEXT_PUBLIC_LOCAL_PHOTO_REVIEW === '1';

export function previewImage(stem: string) {
  return localPhotoReview ? `/images/review/${stem}.webp` : `/images/preview/${stem}.webp`;
}

export function previewImageLabel(reviewLabel: string, subject: string) {
  return localPhotoReview ? reviewLabel : `${subject} illustration`;
}
