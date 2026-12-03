import type { Client } from 'openapi-fetch';
import type { ApiPaths } from './api-paths';
import type { Pokemon, PokemonSpecies } from './api/types.gen';
import type { ItemDetailAclService, ItemDetailDto } from './item-detail-acl';
import { getThemeColor, getTypePresentation, titleCase } from './rest-item-utils';

function formatMeasure(value: number, divisor: number, unit: string): string {
  return `${value / divisor} ${unit}`;
}

export class RestItemDetailAclService implements ItemDetailAclService {
  constructor(private readonly client: Client<ApiPaths>) {}

  async getItemById(id: number | string): Promise<ItemDetailDto | null> {
    const pokemonId = Number(id);
    const pokemonResponse = await this.client.GET('/api/v2/pokemon/{id}.json', {
      params: { path: { id: pokemonId } },
    });
    if (pokemonResponse.error) {
      if (pokemonResponse.response?.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch item details for ID ${id}`);
    }
    if (!pokemonResponse.data) {
      throw new Error(`The item detail response for ID ${id} did not contain data`);
    }

    const pokemon: Pokemon = pokemonResponse.data;
    const speciesResponse = await this.client.GET('/api/v2/pokemon-species/{id}.json', {
      params: { path: { id: pokemonId } },
    });
    if (speciesResponse.error || !speciesResponse.data) {
      throw new Error(`Failed to fetch item species details for ID ${id}`);
    }

    const species: PokemonSpecies = speciesResponse.data;
    const type = pokemon.types[0]?.type.name ?? '';
    const presentation = getTypePresentation(type);
    const stats = Object.fromEntries(
      pokemon.stats.map(({ stat, base_stat }) => [stat.name, base_stat]),
    ) as Record<string, number>;
    const description = species.flavor_text_entries
      .find((entry) => entry.language.name === 'en')
      ?.flavor_text.replace(/[\n\f]/g, ' ')
      .trim() ?? '';

    return {
      id: pokemon.id,
      name: titleCase(pokemon.name),
      formattedNumber: `#${pokemon.id.toString().padStart(3, '0')}`,
      spriteUrl: pokemon.sprites.front_default ?? '',
      types: pokemon.types.map(({ type: pokemonType }) => titleCase(pokemonType.name)),
      emoji: presentation.emoji,
      bgClass: presentation.bgClass,
      textClass: presentation.textClass,
      themeColor: getThemeColor(species.color.name),
      weight: formatMeasure(pokemon.weight, 10, 'kg'),
      height: formatMeasure(pokemon.height, 10, 'm'),
      moves: pokemon.moves
        .slice(0, 4)
        .map(({ move }) => titleCase(move.name)),
      description,
      stats: {
        hp: stats.hp ?? 0,
        atk: stats.attack ?? 0,
        def: stats.defense ?? 0,
        satk: stats['special-attack'] ?? 0,
        sdef: stats['special-defense'] ?? 0,
        spd: stats.speed ?? 0,
      },
    };
  }
}
