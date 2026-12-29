// The eight sides a front door can face, by name or from a compass reading.
export const SIDES = [
  { id: 'N', en: 'North', th: 'ทิศเหนือ' },
  { id: 'NE', en: 'North-east', th: 'ทิศตะวันออกเฉียงเหนือ' },
  { id: 'E', en: 'East', th: 'ทิศตะวันออก' },
  { id: 'SE', en: 'South-east', th: 'ทิศตะวันออกเฉียงใต้' },
  { id: 'S', en: 'South', th: 'ทิศใต้' },
  { id: 'SW', en: 'South-west', th: 'ทิศตะวันตกเฉียงใต้' },
  { id: 'W', en: 'West', th: 'ทิศตะวันตก' },
  { id: 'NW', en: 'North-west', th: 'ทิศตะวันตกเฉียงเหนือ' },
] as const
export type Side = (typeof SIDES)[number]['id']
/** Each side is 45 degrees wide, with its name in the middle. */
export const sideOf = (degrees: number): Side => SIDES[Math.floor((((degrees % 360) + 22.5) % 360) / 45)].id
