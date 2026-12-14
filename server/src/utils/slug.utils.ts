const ALLOWED_PREFIXES = ['mua', 'season', 'tap', 'ep'] as const;
type AllowedPrefix = (typeof ALLOWED_PREFIXES)[number];

export const movSlugGen = (inputTittle: string, year: number) : string | null => {
  const regex = /\p{Diacritic}/gu;
  const baseSlug = inputTittle
    .trim()
    .normalize('NFD')
    .toLocaleLowerCase()
    .replace(regex, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g,'-')
    .replace(/^[-]+|[-]+$/g, '');
  if(!baseSlug){
    return null;
  };
  return Number.isInteger(year) && year > 0 ? `${baseSlug}-${year}` : baseSlug;
};

export const slugGen = (num: number, prefix: string): string | null => {
  const normalizedPrefix = prefix.trim().toLowerCase() as AllowedPrefix;

  if (!ALLOWED_PREFIXES.includes(normalizedPrefix)) {
    return null;
  };

  if (!Number.isInteger(num) || num <= 0) {
    return null;
  };

  return `${normalizedPrefix}-${num}`;
};

export const parseNumberFromSlug = (slug: string, prefix: string): number | null => {
  if (!(ALLOWED_PREFIXES as readonly string[]).includes(prefix)) {
    return null;
  };
  const regex = new RegExp(`^${prefix}-([1-9]\\d*)$`, 'i');
  const match = slug.trim().match(regex);
  if (!match) return null;

  const num = Number(match[1]);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}