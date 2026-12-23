import type { CommunityPost } from '@/lib/types';

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'sample_fruit_disease_1',
    author: 'Ramesh Gowda',
    location: 'Nanjangud, Mysuru',
    category: 'Disease Help',
    text: 'What is this disease on this mango fruit? Anyone knows what I should spray?',
    imageUrl: '/images/fruit-disease-sample.jpg',
    imageAlt: 'Infected mango fruit',
    likes: 18,
    likedByMe: false,
    isSample: true,
    createdAt: '2026-12-20T08:30:00.000Z',
    comments: [
      {
        id: 'c_fruit_1',
        author: 'Mahesh K. (Mandya)',
        text: 'Looks like fruit borer insect attack. Spray strong chemical insecticide twice this week before it spreads.',
        createdAt: '2026-12-20T09:15:00.000Z',
      },
      {
        id: 'c_fruit_2',
        author: 'Savitha H. (Mysuru)',
        text: 'No brother, that is not fruit borer. Those dark sunken circular spots are Anthracnose (a fungal infection) — insecticide will not stop it. Remove infected fruits, improve airflow, and use neem oil or a copper-based fungicide after checking at Raitha Samparka Kendra.',
        createdAt: '2026-12-20T10:05:00.000Z',
      },
      {
        id: 'c_fruit_3',
        author: 'Basavaraj P. (T. Narasipura)',
        text: 'Savitha is right, I had the exact same problem during humid weather. Avoiding overhead watering and spraying early morning helped save my batch.',
        createdAt: '2026-12-20T11:20:00.000Z',
      },
    ],
  },
  {
    id: 'sample_schemes_2',
    author: 'Lakshmi Devi',
    location: 'Maddur, Mandya',
    category: 'Schemes',
    text: 'Has anyone received the latest PM-KISAN installment or applied for PMFBY crop insurance? What documents are needed before the deadline?',
    likes: 14,
    likedByMe: false,
    isSample: true,
    createdAt: '2026-12-21T07:45:00.000Z',
    comments: [
      {
        id: 'c_scheme_1',
        author: 'Prakash N. (Mysuru)',
        text: 'Make sure your e-KYC and bank Aadhaar seeding are completed on the PM-KISAN portal — mine was delayed until I updated e-KYC.',
        createdAt: '2026-12-21T08:30:00.000Z',
      },
      {
        id: 'c_scheme_2',
        author: 'Kavitha R. (Pandavapura)',
        text: 'For PMFBY crop insurance, keep your RTC/Pahani, Aadhaar card, bank passbook, and sowing certificate ready. You can also check the Schemes tab here for eligibility.',
        createdAt: '2026-12-21T09:10:00.000Z',
      },
      {
        id: 'c_scheme_3',
        author: 'Ramesh Gowda (Nanjangud)',
        text: 'Visit the nearest Raitha Samparka Kendra or CSC center a few days before the cutoff so your upload goes through smoothly.',
        createdAt: '2026-12-21T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'sample_market_3',
    author: 'Suresh M.',
    location: 'Bandipalya, Mysuru',
    category: 'Market Tips',
    text: 'Checked rates on the Mandi tab before harvesting tomatoes — saved money by avoiding low middleman offers and listing directly on F2C Market.',
    likes: 22,
    likedByMe: false,
    isSample: true,
    createdAt: '2026-12-22T06:20:00.000Z',
    comments: [
      {
        id: 'c_market_1',
        author: 'Deepa S. (HD Kote)',
        text: 'Confirmed — direct buyer pickup worked very well for our greens and tomato crates last week, and payment came the same day.',
        createdAt: '2026-12-22T08:05:00.000Z',
      },
    ],
  },
];
