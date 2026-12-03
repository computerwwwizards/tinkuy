import type { Client } from 'openapi-fetch';
import type { ApiPaths } from './api-paths';
import type { GetItemsQuery, GetItemsResult, ItemAclService, ItemDto } from './item-acl';
import { getCategoryPresentation, titleCase } from './rest-item-utils';

export class RestItemAclService implements ItemAclService {
  constructor(private readonly client: Client<ApiPaths>) {}

  async getItems(query: GetItemsQuery = {}): Promise<GetItemsResult> {
    const limit = query.limit ?? 10;
    const offset = query.cursor ? Number.parseInt(query.cursor, 10) : 0;
    const response = await this.client.GET('/api/v2/creatures.json', {
      params: { query: { limit, offset: Number.isNaN(offset) ? 0 : offset } },
    });

    if (response.error) {
      throw new Error('Failed to fetch the item list');
    }
    if (!response.data) {
      throw new Error('The item list response did not contain data');
    }

    const list = response.data;
    const items = list.results.map((creature): ItemDto => {
      const presentation = getCategoryPresentation(creature.category);
      return {
        id: creature.id,
        name: creature.name,
        category: titleCase(creature.category),
        region: creature.region,
        bgClass: presentation.bgClass,
        textClass: presentation.textClass,
        emoji: creature.emoji || presentation.emoji,
      };
    });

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
