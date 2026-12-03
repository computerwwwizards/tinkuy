export interface ItemDto {
  id: number;
  name: string;
  category: string;
  region: string;
  bgClass: string;
  textClass: string;
  emoji: string;
}

export interface GetItemsQuery {
  search?: string;
  cursor?: string;
  limit?: number;
}

export interface GetItemsResult {
  items: ItemDto[];
  nextCursor?: string;
}

export interface ItemAclService {
  getItems(query?: GetItemsQuery): Promise<GetItemsResult>;
}

export const INITIAL_MOCK_ITEMS: ItemDto[] = [
  { id: 1, name: 'Jarjacha', category: 'Andean legend', region: 'Andes', bgClass: 'bg-emerald-100', textClass: 'text-emerald-700', emoji: '🦙' },
  { id: 4, name: 'Pishtaco', category: 'Andean legend', region: 'Andean highlands', bgClass: 'bg-amber-100', textClass: 'text-amber-700', emoji: '🗡️' },
  { id: 7, name: 'Tunche', category: 'Amazonian spirit', region: 'Amazon rainforest', bgClass: 'bg-sky-100', textClass: 'text-sky-700', emoji: '👻' },
  { id: 25, name: 'Muqui', category: 'Andean mine spirit', region: 'Andean mines', bgClass: 'bg-yellow-100', textClass: 'text-yellow-700', emoji: '⛏️' },
  { id: 39, name: 'Chullachaqui', category: 'Amazonian guardian', region: 'Amazon rainforest', bgClass: 'bg-pink-100', textClass: 'text-pink-700', emoji: '🌿' },
  { id: 94, name: 'Supay', category: 'Andean deity', region: 'Andes', bgClass: 'bg-purple-100', textClass: 'text-purple-700', emoji: '👹' },
  { id: 133, name: 'Amaru', category: 'Andean serpent', region: 'Andes', bgClass: 'bg-stone-100', textClass: 'text-stone-700', emoji: '🐍' },
  { id: 143, name: 'Ekeko', category: 'Andean prosperity figure', region: 'Altiplano', bgClass: 'bg-blue-100', textClass: 'text-blue-700', emoji: '🧧' },
  { id: 150, name: 'Naylamp', category: 'Moche mythic founder', region: 'Northern Peru', bgClass: 'bg-indigo-100', textClass: 'text-indigo-700', emoji: '🦅' },
];

const err = new Error('Bail out to client-side rendering') as Error & {
  digest?: string;
};

err.digest = 'BAILOUT_TO_CLIENT_SIDE_RENDERING';

export class ServerMockItemAclService implements ItemAclService {
  async getItems(query: GetItemsQuery = {}): Promise<GetItemsResult> {
    throw err;
  }
}

export class MockItemAclService implements ItemAclService {
  constructor(
    private initialData: ItemDto[] = INITIAL_MOCK_ITEMS,
    private delayMs = 200
  ) {}

  async getItems(query: GetItemsQuery = {}): Promise<GetItemsResult> {
    const { search = '', cursor, limit = 10 } = query;
    const trimmedSearch = search.trim().toLowerCase();

    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }

    let filtered = this.initialData.filter((p) => {
      const matchesName = p.name.toLowerCase().includes(trimmedSearch);
      const matchesNumber = p.id.toString() === trimmedSearch || `#${p.id}` === trimmedSearch;
      return matchesName || matchesNumber;
    });

    if (cursor) {
      const cursorId = parseInt(cursor, 10);
      if (!isNaN(cursorId)) {
        filtered = filtered.filter((p) => p.id > cursorId);
      }
    }

    const items = filtered.slice(0, limit);
    const lastItem = items[items.length - 1];
    const hasMore = filtered.length > limit;
    const nextCursor = hasMore && lastItem ? lastItem.id.toString() : undefined;

    return {
      items,
      nextCursor,
    };
  }
}
