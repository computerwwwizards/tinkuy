import type { Client } from 'openapi-fetch';
import type { ApiPaths } from './api-paths';
import type { ItemDetailAclService, ItemDetailDto } from './item-detail-acl';
import { getCategoryPresentation } from './rest-item-utils';

export class RestItemDetailAclService implements ItemDetailAclService {
  constructor(private readonly client: Client<ApiPaths>) {}

  async getItemById(id: number | string): Promise<ItemDetailDto | null> {
    const creatureId = Number(id);
    const response = await this.client.GET('/api/v2/creatures/{id}.json', {
      params: { path: { id: creatureId } },
    });
    if (response.error) {
      if (response.response?.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch item details for ID ${id}`);
    }
    if (!response.data) {
      throw new Error(`The item detail response for ID ${id} did not contain data`);
    }

    const creature = response.data;
    const presentation = getCategoryPresentation(creature.category);
    return {
      id: creature.id,
      name: creature.name,
      formattedNumber: `#${creature.id.toString().padStart(3, '0')}`,
      category: creature.category,
      region: creature.region,
      emoji: creature.emoji,
      bgClass: presentation.bgClass,
      textClass: presentation.textClass,
      description: creature.description,
      traits: creature.traits,
    };
  }
}
