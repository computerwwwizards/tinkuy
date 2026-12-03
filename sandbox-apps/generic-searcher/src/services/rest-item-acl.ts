import type { Client } from 'openapi-fetch';
import type { ApiPaths } from './api-paths';
import type { Pokemon } from './api/types.gen';
import type { GetItemsQuery, GetItemsResult, ItemAclService, ItemDto } from './item-acl';
import { getTypePresentation, titleCase } from './rest-item-utils';

export class RestItemAclService implements ItemAclService {
  constructor(private readonly client: Client<ApiPaths>) {}

  async getItems(query: GetItemsQuery = {}): Promise<GetItemsResult> {
    const limit = query.limit ?? 10;
    const offset = query.cursor ? Number.parseInt(query.cursor, 10) : 0;
    const response = await this.client.GET('/api/v2/pokemon.json', {
      params: { query: { limit, offset: Number.isNaN(offset) ? 0 : offset } },
    });

    if (response.error) {
      throw new Error('Failed to fetch the item list');
    }
    if (!response.data) {
      throw new Error('The item list response did not contain data');
    }

    const list = response.data;
    const items = await Promise.all(
      list.results.map(async ({ url }) => {
        const idMatch = url.match(/\/(\d+)\.json$/);
        if (!idMatch) {
          throw new Error(`Could not determine an item ID from "${url}"`);
        }

        const detailResponse = await this.client.GET('/api/v2/pokemon/{id}.json', {
          params: { path: { id: Number(idMatch[1]) } },
        });
        if (detailResponse.error || !detailResponse.data) {
          throw new Error(`Failed to fetch item details for ID ${idMatch[1]}`);
        }

        const detail: Pokemon = detailResponse.data;
        const type = detail.types[0]?.type.name ?? '';
        const presentation = getTypePresentation(type);
        const item: ItemDto = {
          id: detail.id,
          name: titleCase(detail.name),
          type: titleCase(type),
          bgClass: presentation.bgClass,
          textClass: presentation.textClass,
          emoji: presentation.emoji,
          spriteUrl: detail.sprites.front_default ?? undefined,
        };
        return item;
      }),
    );

    const search = query.search?.trim().toLowerCase();
    const filteredItems = search
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(search) ||
            item.id.toString() === search ||
            `#${item.id}` === search,
        )
      : items;

    const nextOffset = list.next?.match(/[?&]offset=(\d+)/)?.[1];
    return {
      items: filteredItems,
      nextCursor: nextOffset,
    };
  }
}
