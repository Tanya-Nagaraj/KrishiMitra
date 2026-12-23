import type { DistrictId, SoilType } from '@/lib/types';

export const SOIL_TYPES: SoilType[] = [
  'Red Loamy',
  'Red Sandy',
  'Black Cotton',
  'Alluvial',
  'Laterite',
  'Clay',
];

export const DEFAULT_SOIL_BY_DISTRICT: Record<DistrictId, SoilType> = {
  mysuru: 'Red Loamy',
  mandya: 'Red Loamy',
  bengaluru_rural: 'Red Sandy',
  belagavi: 'Black Cotton',
  hubballi: 'Black Cotton',
};
