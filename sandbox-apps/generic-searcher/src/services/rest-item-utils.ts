const categoryPresentation: Record<
  string,
  { bgClass: string; textClass: string; emoji: string }
> = {
  'andean legend': { bgClass: 'bg-emerald-100', textClass: 'text-emerald-700', emoji: '🏔️' },
  'andean mine spirit': { bgClass: 'bg-amber-100', textClass: 'text-amber-700', emoji: '⛏️' },
  'amazonian spirit': { bgClass: 'bg-sky-100', textClass: 'text-sky-700', emoji: '🌳' },
  'amazonian guardian': { bgClass: 'bg-lime-100', textClass: 'text-lime-700', emoji: '🌿' },
  'andean deity': { bgClass: 'bg-purple-100', textClass: 'text-purple-700', emoji: '🌙' },
  'andean serpent': { bgClass: 'bg-indigo-100', textClass: 'text-indigo-700', emoji: '🐍' },
  'andean prosperity figure': { bgClass: 'bg-blue-100', textClass: 'text-blue-700', emoji: '🧧' },
  'moche mythic founder': { bgClass: 'bg-stone-100', textClass: 'text-stone-700', emoji: '🌊' },
};

const defaultPresentation = {
  bgClass: 'bg-gray-100',
  textClass: 'text-gray-700',
  emoji: '🪶',
};

export function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getCategoryPresentation(category?: string) {
  if (!category) {
    return defaultPresentation;
  }
  return categoryPresentation[category.toLowerCase()] ?? defaultPresentation;
}
