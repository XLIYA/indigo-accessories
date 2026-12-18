import collection from './collection.json'
const braceletDetail = '/products/bracelet-stack-detail.jpg'
const braceletFront = '/products/bracelet-stack-front.jpg'
const summerBracelets = '/products/bracelets-summer-lifestyle.jpg'
const crescentDetail = '/products/crescent-pendant-detail.jpg'
const floralBracelets = '/products/floral-bracelets-lifestyle.jpg'
const midnightPearls = '/products/midnight-pearls.jpg'
const moonLifestyle = '/products/moon-necklace-lifestyle.jpg'
const moonSet = '/products/moon-necklace-set.jpg'
const orbitLifestyle = '/products/orbit-necklace-lifestyle.jpg'
const turquoiseLifestyle = '/products/turquoise-bracelets-lifestyle.jpg'
import type { Category, Product, Profile, Review } from './types'

export const demoCategories: Category[] = [
  {
    id: 'cat-bracelets',
    name: 'دستبند',
    slug: 'bracelets',
    description: 'لایه‌لایه، رنگی و ساخته‌شده برای استایل روزمره.',
    image: braceletFront,
  },
  {
    id: 'cat-necklaces',
    name: 'گردنبند',
    slug: 'necklaces',
    description: 'قطعه‌هایی با فرم‌های جسور برای کامل کردن یقه.',
    image: crescentDetail,
  },
  {
    id: 'cat-sets',
    name: 'ست‌های خاص',
    slug: 'sets',
    description: 'ترکیب‌هایی که با هم بهتر دیده می‌شوند.',
    image: moonSet,
  },
]

demoCategories.push(...collection.categories)

export const demoProducts: Product[] = [
  {
    id: 'product-turquoise',
    name: 'دستبند فیروزه ایندیگو',
    slug: 'turquoise-indigo-cuff',
    price: 1_450_000,
    description:
      'دستبند پهن با قطعات فیروزه‌ای رگه‌دار؛ یک نقطه رنگی آرام اما کاملاً به‌یادماندنی.',
    usageText:
      'به‌تنهایی یا کنار دستبندهای سفید و نقره‌ای استفاده کنید. از تماس مستقیم با عطر دور نگه دارید.',
    images: [braceletFront, braceletDetail, turquoiseLifestyle],
    categories: [demoCategories[0]],
    tags: ['فیروزه', 'پهن', 'تابستانی', 'دستبند'],
    specs: [
      { key: 'جنس', value: 'سنگ مصنوعی و کش مقاوم' },
      { key: 'عرض', value: '۵ سانتی‌متر' },
      { key: 'رنگ', value: 'فیروزه‌ای رگه‌دار' },
    ],
    inStock: true,
    stockQuantity: 7,
    featured: true,
    viewCount: 183,
    likeCount: 48,
    reviewCount: 12,
    averageRating: 4.9,
  },
  {
    id: 'product-shell',
    name: 'دستبند صدف موج',
    slug: 'shell-wave-bracelet',
    price: 980_000,
    description: 'لایه‌های صدفی سبک با درخشش نرم برای استایل‌های روشن و مینیمال.',
    usageText:
      'با لباس‌های سفید، کرم یا آبی روشن ست کنید و پس از استفاده با پارچه نرم تمیز شود.',
    images: [summerBracelets, braceletDetail],
    categories: [demoCategories[0]],
    tags: ['صدف', 'سفید', 'سبک', 'دستبند'],
    specs: [
      { key: 'جنس', value: 'صدف فرآوری‌شده' },
      { key: 'سایز', value: 'فری‌سایز کشی' },
    ],
    inStock: true,
    stockQuantity: 11,
    featured: true,
    viewCount: 141,
    likeCount: 34,
    reviewCount: 8,
    averageRating: 4.7,
  },
  {
    id: 'product-flower',
    name: 'دستبند گل‌ریز پاپ',
    slug: 'flower-pop-bangle',
    price: 1_120_000,
    description: 'بنگل سفید با گل‌های صورتی ریز؛ بازیگوش، نوستالژیک و مناسب استایل روز.',
    usageText: 'در کنار بنگل‌های فلزی ساده استفاده کنید تا طرح گل‌ها بیشتر دیده شود.',
    images: [floralBracelets, summerBracelets],
    categories: [demoCategories[0], demoCategories[2]],
    tags: ['گل', 'صورتی', 'بنگل', 'دستبند'],
    specs: [
      { key: 'جنس', value: 'رزین براق' },
      { key: 'قطر داخلی', value: '۶.۵ سانتی‌متر' },
    ],
    inStock: false,
    stockQuantity: 0,
    featured: false,
    viewCount: 96,
    likeCount: 29,
    reviewCount: 5,
    averageRating: 4.6,
  },
  {
    id: 'product-crescent',
    name: 'گردنبند هلال نیمه‌شب',
    slug: 'midnight-crescent-necklace',
    price: 1_890_000,
    description:
      'آویز هلال نقره‌ای با حکاکی هندسی روی بند مشکی بلند؛ جسور و مناسب لایه‌سازی.',
    usageText:
      'روی یقه‌های ساده یا کنار چوکر مشکی استفاده کنید. با مواد شوینده تماس نداشته باشد.',
    images: [crescentDetail, moonLifestyle, moonSet],
    categories: [demoCategories[1], demoCategories[2]],
    tags: ['هلال', 'ماه', 'نقره‌ای', 'گردنبند', 'یقه'],
    specs: [
      { key: 'جنس آویز', value: 'آلیاژ آبکاری‌شده' },
      { key: 'طول بند', value: '۷۲ سانتی‌متر' },
      { key: 'ابعاد آویز', value: '۶ × ۵.۵ سانتی‌متر' },
    ],
    inStock: true,
    stockQuantity: 4,
    featured: true,
    viewCount: 267,
    likeCount: 79,
    reviewCount: 18,
    averageRating: 4.9,
  },
  {
    id: 'product-pearls',
    name: 'رشته مروارید دارک‌مود',
    slug: 'dark-mood-pearls',
    price: 1_670_000,
    description: 'مرواریدهای درشت در طیف بنفش، نفتی و دودی برای یک استایل شبانه متفاوت.',
    usageText:
      'به‌صورت تک‌رشته یا همراه آویز هلال استفاده شود. در جعبه پارچه‌ای نگهداری کنید.',
    images: [midnightPearls, moonSet, orbitLifestyle],
    categories: [demoCategories[1], demoCategories[2]],
    tags: ['مروارید', 'بنفش', 'نفتی', 'گردنبند'],
    specs: [
      { key: 'جنس', value: 'مروارید شیشه‌ای' },
      { key: 'طول', value: '۴۵ سانتی‌متر + زنجیر تنظیم' },
    ],
    inStock: true,
    stockQuantity: 5,
    featured: true,
    viewCount: 215,
    likeCount: 63,
    reviewCount: 14,
    averageRating: 4.8,
  },
]

export const previewProducts: Product[] = [
  ...collection.products.map((p) => ({
    ...p,
    categories: p.categories.map((c) => demoCategories.find((d) => d.slug === c.slug) ?? c),
  })),
  ...demoProducts,
]

export const demoReviews: Review[] = [
  {
    id: 'review-1',
    type: 'product',
    productId: 'product-crescent',
    userId: 'demo-user-1',
    reviewerName: 'هلیا',
    reviewerAvatar: 'ه',
    rating: 5,
    comment: 'زنجیرش ظریفه. روی یقهٔ ساده خیلی خوب می‌شینه.',
    createdAt: '2026-07-18T12:00:00.000Z',
    featured: true,
  },
  {
    id: 'review-2',
    type: 'service',
    productId: null,
    userId: 'demo-user-2',
    reviewerName: 'رها',
    reviewerAvatar: 'ر',
    rating: 5,
    comment: 'برای هدیه گرفته بودم، بسته‌بندیش مرتب بود.',
    createdAt: '2026-07-20T09:30:00.000Z',
    featured: true,
  },
  {
    id: 'review-3',
    type: 'product',
    productId: 'product-turquoise',
    userId: 'demo-user-3',
    reviewerName: 'سارا',
    reviewerAvatar: 'س',
    rating: 5,
    comment: 'رنگش شبیه عکسه، فقط روی مچ من یکم آزاده.',
    createdAt: '2026-07-22T16:00:00.000Z',
    featured: true,
  },
]

export const demoProfile: Profile = {
  id: 'demo-admin',
  displayName: 'مدیر ایندیگو',
  email: 'admin@indigo-accessories.com',
  avatarUrl: '',
  role: 'admin',
}
