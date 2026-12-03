const typePresentation: Record<
  string,
  { bgClass: string; textClass: string; emoji: string }
> = {
  bug: { bgClass: 'bg-lime-100', textClass: 'text-lime-700', emoji: '🐛' },
  dark: { bgClass: 'bg-gray-200', textClass: 'text-gray-700', emoji: '🌙' },
  dragon: { bgClass: 'bg-indigo-100', textClass: 'text-indigo-700', emoji: '🐉' },
  electric: { bgClass: 'bg-yellow-100', textClass: 'text-yellow-700', emoji: '⚡' },
  fairy: { bgClass: 'bg-pink-100', textClass: 'text-pink-700', emoji: '✨' },
  fighting: { bgClass: 'bg-orange-100', textClass: 'text-orange-700', emoji: '🥊' },
  fire: { bgClass: 'bg-red-100', textClass: 'text-red-700', emoji: '🔥' },
  flying: { bgClass: 'bg-sky-100', textClass: 'text-sky-700', emoji: '🪽' },
  ghost: { bgClass: 'bg-violet-100', textClass: 'text-violet-700', emoji: '👻' },
  grass: { bgClass: 'bg-emerald-100', textClass: 'text-emerald-700', emoji: '🌱' },
  ground: { bgClass: 'bg-amber-100', textClass: 'text-amber-700', emoji: '⛰️' },
  ice: { bgClass: 'bg-cyan-100', textClass: 'text-cyan-700', emoji: '❄️' },
  normal: { bgClass: 'bg-stone-100', textClass: 'text-stone-700', emoji: '⚪' },
  poison: { bgClass: 'bg-purple-100', textClass: 'text-purple-700', emoji: '☠️' },
  psychic: { bgClass: 'bg-fuchsia-100', textClass: 'text-fuchsia-700', emoji: '🔮' },
  rock: { bgClass: 'bg-stone-200', textClass: 'text-stone-700', emoji: '🪨' },
  steel: { bgClass: 'bg-slate-200', textClass: 'text-slate-700', emoji: '⚙️' },
  water: { bgClass: 'bg-blue-100', textClass: 'text-blue-700', emoji: '💧' },
};

const defaultPresentation = {
  bgClass: 'bg-gray-100',
  textClass: 'text-gray-700',
  emoji: '✨',
};

export function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getTypePresentation(type?: string) {
  if (!type) {
    return defaultPresentation;
  }
  return typePresentation[type.toLowerCase()] ?? defaultPresentation;
}

export function getThemeColor(color?: string): string {
  const colors: Record<string, string> = {
    black: '#333333',
    blue: '#6890F0',
    brown: '#A8A878',
    gray: '#A8A878',
    green: '#78C850',
    pink: '#EE99AC',
    purple: '#A040A0',
    red: '#F08030',
    white: '#F8F8F8',
    yellow: '#F8D030',
  };
  return colors[color?.toLowerCase() ?? ''] ?? '#A8A77A';
}
