/** Cities people can pick. Shops and renters both choose one; the list can grow. */
export const CITIES = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Quetta',
] as const;

export type City = (typeof CITIES)[number];

/** True when a pickup place such as "Gulberg III, Lahore - Shop 4" is in the city. */
export function isInCity(pickupArea: string | null | undefined, city: string | null): boolean {
  if (!city) return true;
  return (pickupArea ?? '').toLowerCase().includes(city.toLowerCase());
}

/** The city named inside a free-text place, if any. */
export function cityOf(place: string | null | undefined): City | null {
  const text = (place ?? '').toLowerCase();
  return CITIES.find((c) => text.includes(c.toLowerCase())) ?? null;
}
