import type { AgriEvent } from '@/lib/types';

export const AGRI_EVENTS: AgriEvent[] = [
  {
    id: 'evt_mysuru_krishi_mela',
    title: 'Mysuru District Krishi Mela & Millet Utsav 2026',
    date: '18–20 Dec 2026',
    timeRange: '09:30 AM – 05:30 PM',
    venue: 'Organic Farming Research Station, Naganahalli, Mysuru',
    district: 'Mysuru',
    organizer: 'UAS Bengaluru & Dept. of Agriculture, Mysuru',
    focusTags: ['Millets', 'Drip Irrigation', 'Seed Fair', 'FPO Meet'],
    description:
      'Live crop demonstrations of drought-tolerant Ragi & pulse varieties, subsidized farm machinery stalls, and direct FPO buyer-seller networking.',
    entryType: 'Free Entry for Farmers',
  },
  {
    id: 'evt_mandya_sugarcane_expo',
    title: 'Mandya Smart Irrigation & Sugarcane Tech Expo',
    date: '27 Dec 2026',
    timeRange: '10:00 AM – 04:00 PM',
    venue: 'V.C. Farm Zonal Agricultural Research Station, Mandya',
    district: 'Mandya',
    organizer: 'KVK Mandya & Karnataka Micro-Irrigation Cell',
    focusTags: ['Water Saving', 'Drip Kits', 'Mechanization'],
    description:
      'Hands-on field workshop on subsurface drip irrigation, intercropping with pulses, and solar pump subsidy registration helpdesk.',
    entryType: 'Free Entry • Lunch Provided',
  },
  {
    id: 'evt_bengaluru_agritech',
    title: 'Karnataka State Agri-Tech & Horticulture Summit',
    date: '08–10 Jan 2027',
    timeRange: '09:00 AM – 06:00 PM',
    venue: 'GKVK Campus, University of Agricultural Sciences, Bengaluru',
    district: 'Bengaluru Rural',
    organizer: 'UAS Bengaluru & Karnataka State Dept. of Horticulture',
    focusTags: ['Agri-Tech', 'Protected Cultivation', 'Cold Chain', 'Exports'],
    description:
      'State-level exhibition showcasing polyhouse vegetable cultivation, solar cold storage units, F2C market linkages, and KCC credit clinics.',
    entryType: 'Free Entry with Farmer ID',
  },
  {
    id: 'evt_nanjangud_fpo_workshop',
    title: 'Nanjangud FPO Direct Marketing & Grading Workshop',
    date: '16 Jan 2027',
    timeRange: '10:30 AM – 02:30 PM',
    venue: 'APMC Market Yard Hall, Nanjangud',
    district: 'Mysuru',
    organizer: 'Mysuru Horticulture FPO Federation',
    focusTags: ['Direct F2C', 'Post-Harvest', 'Packaging'],
    description:
      'Practical training on vegetable grading, crate packaging to cut transport loss, and direct selling to urban apartment cooperatives.',
    entryType: 'Free Registration at Venue',
  },
  {
    id: 'evt_belagavi_organic_fair',
    title: 'North Karnataka Natural Farming & Pulse Fair',
    date: '24–25 Jan 2027',
    timeRange: '09:30 AM – 05:00 PM',
    venue: 'APMC Exhibition Ground, Belagavi',
    district: 'Belagavi',
    organizer: 'UAS Dharwad & KVK Belagavi',
    focusTags: ['Natural Farming', 'Pulses', 'Bio-Inputs'],
    description:
      'Farmer-led sessions on Jeevamrutha preparation, pest-trap cropping for chilli and onion, and organic certification desk.',
    entryType: 'Free Entry',
  },
];
